// Makes the "thumb" and "large" copies of every photo that does not have them.
//
// The /admin upload normally makes them in the browser; this catches any
// that failed. It reads every row of the `photos` table, downloads the
// original from Supabase Storage and uploads two WebP copies under _sized/
// (names in lib/imageVariants.js). Originals are never changed.
// Photos that already have both copies are skipped, so it is safe to re-run.
//
// Needs (GitHub → Settings → Secrets and variables → Actions → Secrets):
//   SUPABASE_SERVICE_ROLE_KEY – the secret key (Supabase → Project Settings → API Keys)
// SUPABASE_URL is read from site.config.js unless set.
//
// Options:
//   --force    regenerate everything, even copies that already exist
//   --dry-run  only print what would happen
//   --local <in> <out>  test mode: resize files in a folder, no Supabase at all

import sharp from 'sharp';
import fs from 'node:fs/promises';
import path from 'node:path';
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';
import { BUCKET, VARIANTS, variantPath } from '../lib/imageVariants.js';

const require = createRequire(import.meta.url);
const args = process.argv.slice(2);
const FORCE = args.includes('--force');
const DRY_RUN = args.includes('--dry-run');
const ONE_YEAR = '31536000';

sharp.cache(false);

export async function makeVariants(buffer) {
  const meta = await sharp(buffer).metadata();
  const rotated = (meta.orientation || 1) >= 5;
  const width = rotated ? meta.height : meta.width;
  const height = rotated ? meta.width : meta.height;

  // THUMB: 800px wide, never enlarged.
  const thumb = await sharp(buffer)
    .rotate() // respect the camera's orientation flag
    .resize({ width: VARIANTS.thumb.width, withoutEnlargement: true })
    .webp({ quality: VARIANTS.thumb.quality, effort: 5 })
    .toBuffer();

  // LARGE: longest side 2400px, high quality.
  const edge = VARIANTS.large.longEdge;
  const large = await sharp(buffer)
    .rotate()
    .resize({ width: edge, height: edge, fit: 'inside', withoutEnlargement: true })
    .webp({ quality: VARIANTS.large.quality, effort: 5, smartSubsample: true })
    .toBuffer();

  return { thumb, large, meta: { width, height } };
}

const mb = (n) => (n / 1e6).toFixed(2) + 'MB';

async function runLocal(inDir, outDir) {
  await fs.mkdir(outDir, { recursive: true });
  for (const name of await fs.readdir(inDir)) {
    if (!/\.(png|jpe?g|webp|avif|tiff?)$/i.test(name)) continue;
    const buf = await fs.readFile(path.join(inDir, name));
    const { thumb, large, meta } = await makeVariants(buf);
    const base = name.replace(/\.[^.]+$/, '');
    await fs.writeFile(path.join(outDir, `${base}.thumb.webp`), thumb);
    await fs.writeFile(path.join(outDir, `${base}.large.webp`), large);
    console.log(`${name} (${meta.width}x${meta.height}): original ${mb(buf.length)} → large ${mb(large.length)}, thumb ${mb(thumb.length)}`);
  }
}

async function runSupabase() {
  const { createClient } = await import('@supabase/supabase-js');
  const url = process.env.SUPABASE_URL || require('../site.config.js').NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!key) {
    console.log('::notice::SUPABASE_SERVICE_ROLE_KEY is not set, so nothing was checked. Add it as a repository secret to turn this job on.');
    return;
  }
  const supabase = createClient(url, key, { auth: { persistSession: false } });
  const bucket = supabase.storage.from(BUCKET);

  const { data: photos, error } = await supabase.from('photos').select('id, image_path');
  if (error) throw error;

  const exists = async (p) => {
    const dir = p.slice(0, p.lastIndexOf('/'));
    const file = p.slice(p.lastIndexOf('/') + 1);
    const { data } = await bucket.list(dir, { search: file, limit: 100 });
    return (data || []).some((f) => f.name === file);
  };

  let done = 0, skipped = 0, failed = 0;
  for (const { id, image_path: p } of photos) {
    const thumbPath = variantPath(p, 'thumb');
    const largePath = variantPath(p, 'large');
    try {
      if (!FORCE && (await exists(thumbPath)) && (await exists(largePath))) {
        skipped++;
        continue;
      }
      const { data: blob, error: dlErr } = await bucket.download(p);
      if (dlErr) throw dlErr;
      const buf = Buffer.from(await blob.arrayBuffer());
      const { thumb, large, meta } = await makeVariants(buf);
      console.log(`✓ ${p} (${meta.width}x${meta.height}): ${mb(buf.length)} → large ${mb(large.length)}, thumb ${mb(thumb.length)}`);
      if (!DRY_RUN) {
        for (const [target, body] of [[thumbPath, thumb], [largePath, large]]) {
          const { error: upErr } = await bucket.upload(target, body, {
            contentType: 'image/webp',
            cacheControl: ONE_YEAR,
            upsert: true,
          });
          if (upErr) throw upErr;
        }
        // fill in the size if the upload could not record it
        await supabase.from('photos').update({ width: meta.width, height: meta.height }).eq('id', id).is('width', null);
      }
      done++;
    } catch (e) {
      failed++;
      console.error(`✗ ${p}: ${e.message || e}`);
    }
  }

  console.log(`\nDone. Made copies for ${done}, already done ${skipped}, failed ${failed}.`);
  if (DRY_RUN) console.log('(dry run: nothing was uploaded)');
  if (failed) process.exit(1);
}

// Run only when started directly (other scripts may import makeVariants).
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const localIdx = args.indexOf('--local');
  if (localIdx !== -1) {
    await runLocal(args[localIdx + 1], args[localIdx + 2]);
  } else {
    await runSupabase();
  }
}
