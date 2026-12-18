// pages/[category].js — one page per photo category (www.tongkezhou.com/<slug>).
// The site is static, so the pages are made at build time from the
// categories in Supabase, with the photos of that moment written into the
// HTML (for search engines; the browser loads the current list). A
// category added in /admin after the last deploy still works right away:
// GitHub Pages answers its address with 404.html, and pages/404.js shows
// the category from there.
import React from 'react';
import CategoryGallery from '../components/CategoryGallery';
import Seo from '../components/Seo';
import { DEFAULT_CATEGORIES } from '../lib/categories';
import { getPhotos } from '../lib/photos';
import { buildCategories, personJsonLd, SITE_URL, LICENSE_URL, ACQUIRE_LICENSE_URL } from '../lib/seo';

export function categoryDescription(c) {
  return `${c.name_en} photography by Kenzo Tong (Kezhou Tong, 童柯舟), photographer based in Germany. ${c.name_zh || c.name_en}摄影作品。`;
}

export function categoryJsonLd(c, photos, path) {
  return [
    personJsonLd(),
    {
      '@type': 'CollectionPage',
      '@id': `${SITE_URL}${path}#page`,
      url: `${SITE_URL}${path}`,
      name: `${c.name_en} · Kenzo Tong`,
      description: categoryDescription(c),
      isPartOf: { '@id': `${SITE_URL}/#website` },
      author: { '@id': `${SITE_URL}/#person` },
      image: photos.slice(0, 20).map((p) => ({
        '@type': 'ImageObject',
        contentUrl: p.large,
        thumbnailUrl: p.thumb,
        ...(p.width && p.height ? { width: p.width, height: p.height } : {}),
        caption: p.title || `${c.name_en} photography by Kenzo Tong`,
        creator: { '@id': `${SITE_URL}/#person` },
        creditText: 'Kenzo Tong',
        copyrightNotice: '© Kenzo Tong',
        license: LICENSE_URL,
        acquireLicensePage: ACQUIRE_LICENSE_URL,
      })),
    },
  ];
}

export default function CategoryPage({ slug, category, photos }) {
  const path = `/${slug}`;
  return (
    <>
      <Seo
        title={category.name_en}
        description={categoryDescription(category)}
        path={path}
        image={photos[0]?.large}
        jsonLd={categoryJsonLd(category, photos, path)}
      />
      <CategoryGallery slug={slug} category={category} initialPhotos={photos.length ? photos : undefined} />
    </>
  );
}

export async function getStaticPaths() {
  const categories = await buildCategories();
  const slugs = new Set([...DEFAULT_CATEGORIES, ...categories].map((c) => c.slug));
  return { paths: [...slugs].map((category) => ({ params: { category } })), fallback: false };
}

export async function getStaticProps({ params }) {
  const categories = await buildCategories();
  const slug = params.category;
  const category =
    [...categories, ...DEFAULT_CATEGORIES].find((c) => c.slug === slug) || { slug, name_en: slug, name_zh: slug };
  let photos = [];
  try {
    photos = await getPhotos(slug);
  } catch (err) {
    console.warn(`[category pages] photos of "${slug}" not readable at build time:`, err.message);
  }
  return { props: { slug, category, photos, categories } };
}
