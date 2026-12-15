// pages/[category].js — one page per photo category (www.tongkezhou.com/<slug>).
// The site is static, so the pages are made at build time from the
// categories in Supabase. A category added in /admin after the last deploy
// still works right away: GitHub Pages answers its address with 404.html,
// and pages/404.js shows the category from there.
import React from 'react';
import CategoryGallery from '../components/CategoryGallery';
import { DEFAULT_CATEGORIES, getCategories } from '../lib/categories';

export default function CategoryPage({ slug }) {
  return <CategoryGallery slug={slug} />;
}

export async function getStaticPaths() {
  let categories = DEFAULT_CATEGORIES;
  try {
    categories = await getCategories();
  } catch (err) {
    console.warn('[category pages] categories table not readable, using the defaults:', err.message);
  }
  const slugs = new Set([...DEFAULT_CATEGORIES, ...categories].map((c) => c.slug));
  return { paths: [...slugs].map((category) => ({ params: { category } })), fallback: false };
}

export async function getStaticProps({ params }) {
  return { props: { slug: params.category } };
}
