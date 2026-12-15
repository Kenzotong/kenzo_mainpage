import '../styles/globals.css';
import '../styles/admin.css';
import React from 'react';
import Head from 'next/head';
import { useRouter } from 'next/router';
import Navbar from '../components/Navbar';

// Every public page: navigation on the left, the page on the right.
function MyApp({ Component, pageProps }) {
  const router = useRouter();

  // /admin has its own layout, without the site's navigation.
  if (router.pathname === '/admin') return <Component {...pageProps} />;

  return (
    <div className="min-h-screen bg-white text-black font-jost md:flex">
      <Head>
        <title>Kenzo Tong 童可舟 · Photography</title>
      </Head>
      <Navbar />
      <main className="flex-1 min-w-0 px-4 pb-10 md:pl-0 md:pr-6 md:pt-12">
        <Component {...pageProps} />
      </main>
    </div>
  );
}

export default MyApp;
