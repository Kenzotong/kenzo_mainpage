// components/Navbar.js — the navigation column on the left of every page.
// The photo categories come from Supabase (managed in /admin).
import React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { useCategories } from '../lib/categories';

function NavItem({ href, active, en, zh, indent }) {
  return (
    <li>
      <Link
        href={href}
        className={`font-jost inline-block py-[5px] text-[17px] leading-snug transition-colors ${
          indent ? 'pl-3' : ''
        } ${active ? 'text-black' : 'text-neutral-600 hover:text-black'}`}
      >
        <span className={active ? 'border-b border-black' : ''}>{en}</span>
        {zh && <span className="ml-2 text-[13px] text-neutral-400">{zh}</span>}
      </Link>
    </li>
  );
}

const Navbar = () => {
  const router = useRouter();
  const categories = useCategories();
  // On a category added after the last deploy the page is the 404 fallback,
  // so compare with the real address, not the route name.
  const path = (router.asPath || '').split(/[?#]/)[0].replace(/\/$/, '') || '/';

  return (
    <aside className="md:sticky md:top-0 md:h-screen md:w-[260px] lg:w-[280px] shrink-0 flex flex-col px-6 pt-8 pb-6 md:px-10 md:pt-12">
      <Link href="/" aria-label="Kenzo Tong — home" className="block w-[150px] md:w-[170px]">
        <img src="/images/Logo.png" alt="Kenzo Tong 童可舟" className="block w-full h-auto" />
      </Link>

      <nav className="mt-10 md:mt-14">
        <p className="font-jost text-[17px] text-black py-[5px]">
          Work <span className="ml-1 text-[13px] text-neutral-400">作品</span>
        </p>
        <ul>
          {categories.map((c) => (
            <NavItem
              key={c.slug}
              href={`/${c.slug}`}
              active={path === `/${c.slug}`}
              en={c.name_en}
              zh={c.name_zh}
              indent
            />
          ))}
        </ul>
        <ul className="mt-6">
          <NavItem href="/about" active={path === '/about'} en="About" zh="关于我" />
          <NavItem href="/contact" active={path === '/contact'} en="Contact" zh="联系方式" />
        </ul>
      </nav>

      <p className="font-jost mt-auto pt-10 text-[12px] text-neutral-400 hidden md:block">
        &copy; {new Date().getFullYear()} Kenzo Tong
      </p>
    </aside>
  );
};

export default Navbar;
