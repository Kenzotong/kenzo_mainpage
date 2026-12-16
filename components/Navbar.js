// components/Navbar.js — the site navigation.
// Desktop (md and up): a column on the left of every page.
// Phone: a bar across the top with the logo on the left and a menu button
// (three lines) on the right; the button slides the same links in from the
// right as a narrow panel over the whole screen (top bar included), and
// dims the page behind it. The motion lives in styles/globals.css.
// The photo categories come from Supabase (managed in /admin).
import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Globe } from 'lucide-react';
import { useRouter } from 'next/router';
import { useCategories } from '../lib/categories';
import { useLanguage } from '../lib/language';

function NavItem({ href, active, children, indent, onNavigate, order }) {
  return (
    <li className="menu-item" style={{ '--i': order }}>
      <Link
        href={href}
        onClick={onNavigate}
        aria-current={active ? 'page' : undefined}
        className={`inline-block py-[6px] md:py-[3px] text-[18px] md:text-[16px] leading-tight ${
          indent ? 'pl-[14px]' : ''
        } ${active ? 'text-black' : 'text-neutral-800'}`}
      >
        <span className={`nav-underline${active ? ' is-active' : ''}`}>{children}</span>
      </Link>
    </li>
  );
}

// Three lines that turn into an X while the menu is open.
function MenuIcon({ open }) {
  const line = 'absolute left-0 block h-[1.5px] w-full bg-black transition-transform duration-300 ease-in-out';
  return (
    <span className="relative block h-[14px] w-[22px]" aria-hidden="true">
      <span className={`${line} top-0 ${open ? 'translate-y-[6.25px] rotate-45' : ''}`} />
      <span className={`${line} top-[6.25px] transition-opacity ${open ? 'opacity-0' : ''}`} />
      <span className={`${line} bottom-0 ${open ? '-translate-y-[6.25px] -rotate-45' : ''}`} />
    </span>
  );
}

const Navbar = ({ initialCategories }) => {
  const router = useRouter();
  const categories = useCategories(initialCategories);
  const { lang, setLang, t } = useLanguage();
  const [open, setOpen] = useState(false);
  // On a category added after the last deploy the page is the 404 fallback,
  // so compare with the real address, not the route name.
  const path = (router.asPath || '').split(/[?#]/)[0].replace(/\/$/, '') || '/';

  // Close the phone menu whenever the page changes.
  useEffect(() => setOpen(false), [path]);

  // While the phone menu is open: the page behind does not scroll, Escape
  // closes it, and it closes by itself if the window grows to desktop width.
  useEffect(() => {
    if (!open) return undefined;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e) => e.key === 'Escape' && setOpen(false);
    const desktop = window.matchMedia('(min-width: 768px)');
    const onResize = () => desktop.matches && setOpen(false);
    window.addEventListener('keydown', onKey);
    desktop.addEventListener('change', onResize);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener('keydown', onKey);
      desktop.removeEventListener('change', onResize);
    };
  }, [open]);

  const close = () => setOpen(false);

  return (
    <aside className="sticky top-0 z-40 bg-white md:h-screen md:w-[260px] lg:w-[300px] shrink-0 flex flex-col md:pl-12 md:pr-8 md:pt-12 md:pb-10">
      {/* Phone: the top bar. Desktop: just the logo. */}
      <div className="flex h-20 items-center justify-between px-6 md:block md:h-auto md:px-0">
        {/* The logo file is cropped to its letters, so its left edge is the K/T. */}
        <Link href="/" onClick={close} aria-label="Kenzo Tong — home" className="block w-[104px] md:w-[160px]">
          <img src="/images/logo-trimmed.png" alt="Kenzo Tong 童柯舟" className="block w-full h-auto" />
        </Link>
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          aria-expanded={open}
          aria-controls="site-menu"
          aria-label={t('Open menu', '打开菜单')}
          className="md:hidden -mr-3 p-3"
        >
          <MenuIcon open={false} />
        </button>
      </div>

      {/* Phone: the whole page is dimmed while the menu is open; tapping it
          closes the menu. */}
      <div
        onClick={close}
        aria-hidden="true"
        className={`menu-backdrop md:hidden fixed inset-0 bg-black/40${open ? ' is-open' : ''}`}
      />

      {/* Phone: a narrow panel that slides in from the right, full height.
          Desktop: the rest of the column, always shown. */}
      <div
        id="site-menu"
        className={`menu-panel${open ? ' is-open' : ''} fixed top-0 right-0 bottom-0 w-[62vw] max-w-[260px] flex flex-col overflow-y-auto bg-white px-7 pb-10 md:static md:w-auto md:max-w-none md:flex-1 md:overflow-visible md:p-0`}
      >
        {/* Phone: the close button, where the menu button was. */}
        <div className="md:hidden flex h-20 shrink-0 items-center justify-end">
          <button type="button" onClick={close} aria-label={t('Close menu', '关闭菜单')} className="-mr-4 p-3">
            <MenuIcon open />
          </button>
        </div>

        <nav className="md:mt-14">
          <p className="menu-item py-[6px] md:py-[3px] text-[18px] md:text-[16px] leading-tight text-black" style={{ '--i': 0 }}>
            {t('Work', '作品')}
          </p>
          <ul>
            {categories.map((c, i) => (
              <NavItem key={c.slug} href={`/${c.slug}`} active={path === `/${c.slug}`} indent onNavigate={close} order={i + 1}>
                {t(c.name_en, c.name_zh)}
              </NavItem>
            ))}
          </ul>
          <ul className="mt-5">
            <NavItem href="/about" active={path === '/about'} onNavigate={close} order={categories.length + 1}>
              {t('About', '关于我')}
            </NavItem>
          </ul>
        </nav>

        {/* Language switch: the current language is black, the other grey. */}
        <div
          className="menu-item mt-auto pt-6 flex items-center gap-2 text-[14px] leading-none"
          style={{ '--i': categories.length + 2 }}
          aria-label="Language"
        >
          <Globe size={15} strokeWidth={1.5} className="text-black" aria-hidden="true" />
          {[['zh', '中文'], ['en', 'EN']].map(([code, label], i) => (
            <React.Fragment key={code}>
              {i > 0 && <span className="text-neutral-400">/</span>}
              <button
                type="button"
                onClick={() => setLang(code)}
                aria-pressed={lang === code}
                lang={code}
                className={lang === code ? 'text-black' : 'text-neutral-400 hover:text-black transition-colors'}
              >
                {label}
              </button>
            </React.Fragment>
          ))}
        </div>
      </div>
    </aside>
  );
};

export default Navbar;
