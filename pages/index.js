// pages/index.js — the home page shows the first category under Work
// (the order is set in /admin → 分类).
import React from 'react';
import CategoryGallery from '../components/CategoryGallery';
import { useCategoryList } from '../lib/categories';

export default function HomePage() {
  const { categories, settled } = useCategoryList();
  // Wait for the real list so the home page does not show one category
  // and then switch to another.
  if (!settled || !categories.length) return null;
  return <CategoryGallery slug={categories[0].slug} />;
}
