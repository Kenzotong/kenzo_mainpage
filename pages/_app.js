import '../styles/globals.css';
import '../styles/admin.css';
import React from 'react';
import Head from 'next/head';
import { useRouter } from 'next/router';
import Navbar from '../components/Navbar';
import { LanguageProvider, useLanguage } from '../lib/language';

function Layout({ children }) {
  const { t } = useLanguage();
  return (
    <div className="min-h-screen bg-white text-black font-sans md:flex">
      <Head>
        <title>{t('Kenzo Tong · Photography', '童可舟 · 摄影')}</title>
      </Head>
      <Navbar />
      <main className="flex-1 min-w-0 flex flex-col px-6 md:pl-0 md:pr-12 lg:pr-16 md:pt-12">
        <div className="flex-1">{children}</div>
        <footer className="py-10 text-[13px] text-neutral-500">
          &copy; {new Date().getFullYear()} Kenzo Tong. {t('All rights reserved.', '版权所有。')}
        </footer>
      </main>
    </div>
  );
}

// Every public page: navigation on the left, the page on the right.
function MyApp({ Component, pageProps }) {
  const router = useRouter();

  // /admin has its own layout, without the site's navigation.
  if (router.pathname === '/admin') return <Component {...pageProps} />;

  return (
    <LanguageProvider>
      <Layout>
        <Component {...pageProps} />
      </Layout>
    </LanguageProvider>
  );
}

export default MyApp;
