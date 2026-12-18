// lib/categories.js — the photo categories shown in the site's navigation.
// They are rows in the Supabase table "categories" (supabase/categories.sql)
// and are managed in /admin, so a new category needs no code change.
import { useEffect, useState } from 'react';
import { supabase } from './supabase';

// Used until the table answers, and if it does not exist yet.
export const DEFAULT_CATEGORIES = [
  { slug: 'exposition', name_en: 'Exposition', name_zh: '展会', display_order: 1 },
  { slug: 'athletics', name_en: 'Athletics', name_zh: '体育', display_order: 2 },
];

// Slugs are page addresses (www.tongkezhou.com/<slug>), so they must not
// clash with the site's own pages and folders.
export const RESERVED_SLUGS = [
  'about', 'contact', 'license', 'admin', 'quote', 'home', 'index', 'work',
  'images', 'files', '404', '500', 'api', 'static',
];
export const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export async function getCategories() {
  const { data, error } = await supabase
    .from('categories')
    .select('slug, name_en, name_zh, display_order')
    .order('display_order', { ascending: true })
    .order('slug', { ascending: true });
  if (error) throw error;
  return data;
}

const CACHE_KEY = 'site.categories';

function cached() {
  try {
    const list = JSON.parse(window.localStorage.getItem(CACHE_KEY));
    return Array.isArray(list) && list.length ? list : null;
  } catch {
    return null;
  }
}

// The navigation list. Starts from the last list this browser saw (so the
// menu does not jump on every page load), then refreshes from Supabase.
// `settled` is false only while there is neither a saved nor a fresh list.
// `initial`: the list read at build time (getStaticProps), so the page's
// HTML already has the right navigation for search engines.
export function useCategoryList(initial) {
  const [state, setState] = useState(
    initial?.length ? { categories: initial, settled: true } : { categories: DEFAULT_CATEGORIES, settled: false }
  );
  useEffect(() => {
    let live = true;
    const saved = cached();
    if (saved) setState({ categories: saved, settled: true });
    getCategories()
      .then((list) => {
        if (!live) return;
        setState({ categories: list, settled: true });
        try { window.localStorage.setItem(CACHE_KEY, JSON.stringify(list)); } catch {}
      })
      .catch((err) => {
        console.warn('Categories could not be loaded; using the defaults.', err);
        if (live) setState((s) => ({ ...s, settled: true }));
      });
    return () => { live = false; };
  }, []);
  return state;
}

export function useCategories(initial) {
  return useCategoryList(initial).categories;
}
