// Every photo has three versions in the Supabase Storage bucket "photos":
//
//   original – the file you uploaded, never changed (the archive copy)
//   large    – longest side 2400px, WebP, quality 90
//   thumb    – 800px wide, WebP, quality 80
//
// The resized copies sit in the same bucket under "_sized/":
//   photos/exposition/abc-ifa.jpg
//   photos/_sized/large/exposition/abc-ifa.webp
//   photos/_sized/thumb/exposition/abc-ifa.webp
//
// Because the names are predictable, the database only stores image_path.
// The /admin upload makes the copies in the browser, and
// scripts/resize-images.mjs makes any that are missing, with the same names.
// This file is shared by the website, /admin and the Node script, so it
// must not import anything.

export const BUCKET = 'photos';

export const VARIANTS = {
  thumb: { width: 800, quality: 80 },
  large: { longEdge: 2400, quality: 90 },
};

export const SIZED_PREFIX = '_sized';

// Storage path of a resized version, e.g. "_sized/thumb/exposition/abc-ifa.webp"
export function variantPath(originalPath, variant) {
  const withoutExt = originalPath.replace(/\.[^./]+$/, '');
  return `${SIZED_PREFIX}/${variant}/${withoutExt}.webp`;
}

const encodePath = (p) => p.split('/').map(encodeURIComponent).join('/');

export function publicUrl(supabaseUrl, path, bucket = BUCKET) {
  return `${supabaseUrl}/storage/v1/object/public/${bucket}/${encodePath(path)}`;
}

// Public URL of a resized version (variant = 'thumb' | 'large'), or of the
// original when variant is empty.
export function photoUrl(supabaseUrl, imagePath, variant) {
  return publicUrl(supabaseUrl, variant ? variantPath(imagePath, variant) : imagePath);
}
