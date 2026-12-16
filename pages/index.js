// pages/index.js — the home page shows the first category under Work
// (the order is set in /admin → 分类). The categories and that category's
// photos are read at build time too, so the HTML is complete for search
// engines; the browser then follows the current order.
import React from 'react';
import CategoryGallery from '../components/CategoryGallery';
import Seo from '../components/Seo';
import { useCategoryList } from '../lib/categories';
import { getPhotos } from '../lib/photos';
import { useLanguage } from '../lib/language';
import { buildCategories, personJsonLd, websiteJsonLd, DEFAULT_DESCRIPTION } from '../lib/seo';

export default function HomePage({ categories: initial, photos: initialPhotos }) {
  const { categories, settled } = useCategoryList(initial);
  const { t } = useLanguage();
  const first = categories[0];
  return (
    <>
      <Seo path="/" description={DEFAULT_DESCRIPTION} image={initialPhotos?.[0]?.large} jsonLd={[websiteJsonLd(), personJsonLd()]} />
      <h1 className="sr-only">{t('Kenzo Tong — photographer in Germany', '童柯舟 — 旅居德国的摄影师')}</h1>
      {/* Wait for the real list so the home page does not show one
          category and then switch to another. */}
      {settled && first && (
        <CategoryGallery
          slug={first.slug}
          category={first}
          heading={false}
          initialPhotos={initial?.[0]?.slug === first.slug ? initialPhotos : undefined}
        />
      )}
    </>
  );
}

export async function getStaticProps() {
  const categories = await buildCategories();
  let photos = null;
  try {
    if (categories[0]) photos = await getPhotos(categories[0].slug);
  } catch (err) {
    console.warn('[home] photos not readable at build time:', err.message);
  }
  return { props: { categories, photos: photos?.length ? photos : null } };
}
