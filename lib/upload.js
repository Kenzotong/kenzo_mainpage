// Uploading a photo from /admin (browser only).
//
// 1. The ORIGINAL file is uploaded exactly as it is (never re-compressed).
// 2. The browser makes the two smaller copies, with the same sizes and names
//    as scripts/resize-images.mjs:
//      _sized/thumb/<path>.webp   800px wide, quality 80
//      _sized/large/<path>.webp   longest side 2400px, quality 90
// If making the copies fails, the website still works (it falls back to the
// original), and the nightly "Resize photos" job fills the gap.

import { supabase } from './supabase';
import { BUCKET, VARIANTS, variantPath } from './imageVariants';

const ONE_YEAR = '31536000';

// "DSC 0010 (final).JPG" -> "dsc-0010-final.jpg" (Storage dislikes some characters)
function safeFileName(name) {
  const dot = name.lastIndexOf('.');
  const base = (dot > 0 ? name.slice(0, dot) : name)
    .normalize('NFKD')
    .replace(/[^\w\s-]/g, '')
    .trim()
    .replace(/[\s_]+/g, '-')
    .toLowerCase()
    .slice(0, 60) || 'photo';
  const ext = dot > 0 ? name.slice(dot + 1).toLowerCase().replace(/[^a-z0-9]/g, '') : 'jpg';
  return `${base}.${ext}`;
}

async function loadBitmap(file) {
  try {
    return await createImageBitmap(file, { imageOrientation: 'from-image' });
  } catch {
    // older browsers: go through an <img>
    const url = URL.createObjectURL(file);
    try {
      const img = new Image();
      img.src = url;
      await img.decode();
      return img;
    } finally {
      URL.revokeObjectURL(url);
    }
  }
}

// High-quality shrink: halve step by step, then the final exact size.
function drawResized(source, width, height) {
  let cur = source;
  let cw = source.width;
  let ch = source.height;
  while (cw / 2 >= width && ch / 2 >= height) {
    const c = document.createElement('canvas');
    c.width = Math.round(cw / 2);
    c.height = Math.round(ch / 2);
    const ctx = c.getContext('2d');
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(cur, 0, 0, c.width, c.height);
    cur = c;
    cw = c.width;
    ch = c.height;
  }
  const out = document.createElement('canvas');
  out.width = width;
  out.height = height;
  const ctx = out.getContext('2d');
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(cur, 0, 0, width, height);
  return out;
}

function toBlob(canvas, type, quality) {
  return new Promise((resolve) => canvas.toBlob(resolve, type, quality));
}

// WebP if the browser can make it (Chrome, Edge, Firefox, new Safari),
// otherwise a high-quality JPEG (still displays fine under the .webp name).
async function encode(canvas, quality) {
  const webp = await toBlob(canvas, 'image/webp', quality);
  if (webp && webp.type === 'image/webp') return webp;
  return toBlob(canvas, 'image/jpeg', Math.min(0.95, quality + 0.02));
}

function fit(w, h, maxW, maxH) {
  const scale = Math.min(1, maxW / w, maxH / h);
  return [Math.max(1, Math.round(w * scale)), Math.max(1, Math.round(h * scale))];
}

export async function makeVariants(file) {
  const bmp = await loadBitmap(file);
  const w = bmp.width;
  const h = bmp.height;

  const [tw, th] = fit(w, h, VARIANTS.thumb.width, Infinity);
  const thumb = await encode(drawResized(bmp, tw, th), VARIANTS.thumb.quality / 100);

  const edge = VARIANTS.large.longEdge;
  const [lw, lh] = fit(w, h, edge, edge);
  const encoded = await encode(drawResized(bmp, lw, lh), VARIANTS.large.quality / 100);
  // An already small, efficient file is used as-is rather than re-compressed.
  const efficient = ['image/webp', 'image/jpeg', 'image/avif'].includes(file.type);
  const large = efficient && Math.max(w, h) <= edge && file.size <= encoded.size ? file : encoded;

  if (bmp.close) bmp.close();
  return { thumb, large, width: w, height: h };
}

async function put(path, body, upsert) {
  const { error } = await supabase.storage.from(BUCKET).upload(path, body, {
    contentType: body.type || 'application/octet-stream',
    cacheControl: ONE_YEAR,
    upsert,
  });
  if (error) throw error;
}

// Uploads the original + both copies into <category>/.
// Returns { path, width, height }. onStep(text) reports progress.
export async function uploadPhoto(file, category, onStep = () => {}) {
  if (!file.type.startsWith('image/')) throw new Error('这不是图片文件');
  const stamp = Date.now().toString(36);
  const path = `${category}/${stamp}-${safeFileName(file.name)}`;

  onStep('上传原图…');
  await put(path, file, false);

  let width = null;
  let height = null;
  try {
    onStep('生成缩略图和大图…');
    const v = await makeVariants(file);
    width = v.width;
    height = v.height;
    onStep('上传缩略图和大图…');
    await put(variantPath(path, 'thumb'), v.thumb, true);
    await put(variantPath(path, 'large'), v.large, true);
  } catch (e) {
    // the original is safely uploaded; the nightly job will make the copies
    console.warn('Could not make resized copies now:', e);
    onStep('原图已上传（小图稍后由每晚的任务自动补上）');
  }
  return { path, width, height };
}

// Removes the original and both resized copies.
export async function removePhotoFiles(path) {
  const { error } = await supabase.storage
    .from(BUCKET)
    .remove([path, variantPath(path, 'thumb'), variantPath(path, 'large')]);
  if (error) throw error;
}

// Uploads a PDF (e.g. the résumé) into the public "files" bucket.
// Returns its path there.
export async function uploadPdf(file, bucket = 'files') {
  if (file.type !== 'application/pdf') throw new Error('请选择 PDF 文件');
  const path = `${Date.now().toString(36)}-${safeFileName(file.name)}`;
  const { error } = await supabase.storage.from(bucket).upload(path, file, {
    contentType: 'application/pdf',
    cacheControl: ONE_YEAR,
    upsert: false,
  });
  if (error) throw error;
  return path;
}
