// pages/_document.js — the <html> shell of every page.
// lang starts as English (the text written into the HTML at build time);
// lib/language.js changes it when the visitor switches to Chinese.
import { Html, Head, Main, NextScript } from 'next/document';

export default function Document() {
  return (
    <Html lang="en">
      <Head>
        <link rel="icon" href="/favicon.png" type="image/png" sizes="48x48" />
        <link rel="icon" href="/icon.png" type="image/png" sizes="512x512" />
        <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
        <meta name="theme-color" content="#ffffff" />
        <meta name="author" content="Kenzo Tong" />
      </Head>
      <body>
        <Main />
        <NextScript />
      </body>
    </Html>
  );
}
