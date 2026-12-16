// lib/photos.js — reads the photo list from Supabase for the public pages.
import { useEffect, useState } from 'react';
import { supabase, SUPABASE_URL } from './supabase';
import { photoUrl } from './imageVariants';

// page: 'home', or a category slug (see lib/categories.js)
export async function getPhotos(page) {
  let q = supabase
    .from('photos')
    .select('id, category, image_path, width, height, title')
    .order('display_order', { ascending: true })
    .order('id', { ascending: true });
  q = page === 'home' ? q.eq('on_home', true) : q.eq('category', page);
  const { data, error } = await q;
  if (error) throw error;
  return data.map((p) => ({
    ...p,
    thumb: photoUrl(SUPABASE_URL, p.image_path, 'thumb'),
    large: photoUrl(SUPABASE_URL, p.image_path, 'large'),
    original: photoUrl(SUPABASE_URL, p.image_path),
  }));
}

// Lists already fetched in this visit, so going back to a page shows its
// photos at once (they are still refreshed in the background).
const cache = new Map();

// Returns { photos, status } where status is 'loading' | 'ready' | 'error'.
export function usePhotos(page) {
  const [state, setState] = useState(() =>
    cache.has(page) ? { photos: cache.get(page), status: 'ready' } : { photos: [], status: 'loading' }
  );
  useEffect(() => {
    let live = true;
    setState(cache.has(page) ? { photos: cache.get(page), status: 'ready' } : { photos: [], status: 'loading' });
    getPhotos(page)
      .then((photos) => {
        cache.set(page, photos);
        if (live) setState({ photos, status: 'ready' });
      })
      .catch((err) => {
        console.error(`Error loading "${page}" photos:`, err);
        if (live && !cache.has(page)) setState({ photos: [], status: 'error' });
      });
    return () => { live = false; };
  }, [page]);
  return state;
}
