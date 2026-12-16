// pages/index.js — the home page shows the Exposition photos.
import React from 'react';
import CategoryGallery from '../components/CategoryGallery';

const HOME_CATEGORY = 'exposition';

export default function HomePage() {
  return <CategoryGallery slug={HOME_CATEGORY} />;
}
