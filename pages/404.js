// pages/404.js — GitHub Pages serves this for every unknown address.
// If the address is a category added in /admin since the last deploy,
// show that category; otherwise say the page does not exist.
import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import CategoryGallery from '../components/CategoryGallery';
import { getCategories } from '../lib/categories';
import { useLanguage } from '../lib/language';
import Seo from '../components/Seo';

export default function NotFound() {
  const [slug, setSlug] = useState(undefined); // undefined = still checking
  const { t } = useLanguage();

  useEffect(() => {
    const wanted = decodeURIComponent(window.location.pathname)
      .replace(/^\/+|\/+$/g, '')
      .replace(/\.html$/, '');
    if (!wanted || wanted.includes('/')) return setSlug(null);
    getCategories()
      .then((list) => setSlug(list.some((c) => c.slug === wanted) ? wanted : null))
      .catch(() => setSlug(null));
  }, []);

  // Search engines see this page with a 404 status, so it stays out of the index.
  const seo = <Seo title={t('Page not found', '页面不存在')} noindex />;
  if (slug === undefined) return seo;
  if (slug) return <>{seo}<CategoryGallery slug={slug} /></>;
  return (
    <div className="py-10 text-[15px] text-neutral-600">
      {seo}
      <p>{t('This page does not exist.', '页面不存在。')}</p>
      <Link href="/" className="mt-4 inline-block text-black underline">{t('Back to the home page', '回到首页')}</Link>
    </div>
  );
}
