// components/Navbar.js — the navigation column on the left of every page.
// The photo categories come from Supabase (managed in /admin).
import React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { useCategories } from '../lib/categories';
import { useLanguage } from '../lib/language';

function NavItem({ href, active, children, indent }) {
  return (
    <li>
      <Link
        href={href}
        className={`inline-block py-[6px] text-[16px] leading-snug transition-colors ${indent ? 'pl-[14px]' : ''} ${
          active ? 'text-black' : 'text-neutral-800 hover:text-neutral-500'
        }`}
      >
        <span className={active ? 'border-b border-black' : ''}>{children}</span>
      </Link>
    </li>
  );
}

const Navbar = () => {
  const router = useRouter();
  const categories = useCategories();
  const { lang, setLang, t } = useLanguage();
  // On a category added after the last deploy the page is the 404 fallback,
  // so compare with the real address, not the route name.
  const path = (router.asPath || '').split(/[?#]/)[0].replace(/\/$/, '') || '/';

  return (
    <aside className="md:sticky md:top-0 md:h-screen md:w-[260px] lg:w-[300px] shrink-0 flex flex-col px-6 pt-8 pb-4 md:pl-12 md:pr-8 md:pt-12 md:pb-10">
      {/* The logo file is cropped to its letters, so its left edge is the K/T. */}
      <Link href="/" aria-label="Kenzo Tong — home" className="block w-[140px] md:w-[160px]">
        <img src="/images/logo-trimmed.png" alt="Kenzo Tong 童可舟" className="block w-full h-auto" />
      </Link>

      <nav className="mt-10 md:mt-14">
        <p className="py-[6px] text-[16px] text-black">{t('Work', '作品')}</p>
        <ul>
          {categories.map((c) => (
            <NavItem key={c.slug} href={`/${c.slug}`} active={path === `/${c.slug}`} indent>
              {t(c.name_en, c.name_zh)}
            </NavItem>
          ))}
        </ul>
        <ul className="mt-6">
          <NavItem href="/about" active={path === '/about'}>{t('About', '关于我')}</NavItem>
          <NavItem href="/contact" active={path === '/contact'}>{t('Contact', '联系方式')}</NavItem>
        </ul>
      </nav>

      <div className="mt-6 md:mt-auto pt-6 text-[14px]">
        <button
          type="button"
          onClick={() => setLang(lang === 'zh' ? 'en' : 'zh')}
          className="text-neutral-500 hover:text-black transition-colors"
          aria-label={lang === 'zh' ? 'Switch to English' : '切换到中文'}
        >
          {lang === 'zh' ? 'English' : '中文'}
        </button>
      </div>
    </aside>
  );
};

export default Navbar;
