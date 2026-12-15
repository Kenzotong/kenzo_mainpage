// pages/404.js — GitHub Pages serves this for every unknown address.
// If the address is a category added in /admin since the last deploy,
// show that category; otherwise say the page does not exist.
import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import CategoryGallery from '../components/CategoryGallery';
import { getCategories } from '../lib/categories';
import { useLanguage } from '../lib/language';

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

  if (slug === undefined) return null;
  if (slug) return <CategoryGallery slug={slug} />;
  return (
    <div className="py-10 text-[15px] text-neutral-600">
      <p>{t('This page does not exist.', '页面不存在。')}</p>
      <Link href="/" className="mt-4 inline-block text-black underline">{t('Back to the home page', '回到首页')}</Link>
    </div>
  );
}
