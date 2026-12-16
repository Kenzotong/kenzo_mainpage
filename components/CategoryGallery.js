// components/CategoryGallery.js — all photos of one category.
// category: { slug, name_en, name_zh } (name optional); initialPhotos: the
// list read at build time, if any; heading: false where the page has its own <h1>.
import React from 'react';
import PhotoGallery from './PhotoGallery';
import { usePhotos } from '../lib/photos';
import { useLanguage } from '../lib/language';

export default function CategoryGallery({ slug, category, initialPhotos, heading = true }) {
  const { photos, status } = usePhotos(slug, initialPhotos);
  const { t } = useLanguage();
  const name = category ? t(category.name_en, category.name_zh) : null;
  return (
    <>
      {/* The page heading, for search engines and screen readers; the
          navigation already shows the category visually. */}
      {name && heading && <h1 className="sr-only">{t(`${name} — photography by Kenzo Tong`, `${name}摄影作品 — 童可舟`)}</h1>}
      <PhotoGallery
        photos={photos}
        status={status}
        alt={name ? t(`${name} photography by Kenzo Tong`, `${name}摄影 · 童可舟`) : 'Photo by Kenzo Tong'}
      />
    </>
  );
}
