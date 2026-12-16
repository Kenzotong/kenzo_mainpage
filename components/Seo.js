// components/Seo.js — title, description and link-preview tags for one page.
//   <Seo title="Athletics" path="/athletics" image={url} jsonLd={[...]} />
//   <Seo title="…" noindex />  (pages search engines should skip)
import Head from 'next/head';
import { SITE_NAME, DEFAULT_DESCRIPTION, DEFAULT_IMAGE, absoluteUrl } from '../lib/seo';

export default function Seo({ title, description = DEFAULT_DESCRIPTION, path, image = DEFAULT_IMAGE, noindex, jsonLd }) {
  const fullTitle = title ? `${title} · ${SITE_NAME}` : `${SITE_NAME} (Kezhou Tong) · Photography | 童柯舟 · 摄影`;
  const url = path != null ? absoluteUrl(path) : null;
  const img = absoluteUrl(image);
  return (
    <Head>
      <title>{fullTitle}</title>
      <meta key="description" name="description" content={description} />
      {noindex && <meta key="robots" name="robots" content="noindex, follow" />}
      {url && <link key="canonical" rel="canonical" href={url} />}
      <meta key="og:type" property="og:type" content={jsonLd?.some((d) => d['@type'] === 'ProfilePage') ? 'profile' : 'website'} />
      <meta key="og:site_name" property="og:site_name" content={SITE_NAME} />
      <meta key="og:title" property="og:title" content={fullTitle} />
      <meta key="og:description" property="og:description" content={description} />
      {url && <meta key="og:url" property="og:url" content={url} />}
      <meta key="og:image" property="og:image" content={img} />
      <meta key="og:locale" property="og:locale" content="en_US" />
      <meta key="og:locale:alt" property="og:locale:alternate" content="zh_CN" />
      <meta key="twitter:card" name="twitter:card" content="summary_large_image" />
      <meta key="twitter:title" name="twitter:title" content={fullTitle} />
      <meta key="twitter:description" name="twitter:description" content={description} />
      <meta key="twitter:image" name="twitter:image" content={img} />
      {jsonLd && (
        <script
          key="jsonld"
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({ '@context': 'https://schema.org', '@graph': jsonLd }).replace(/</g, '\\u003c'),
          }}
        />
      )}
    </Head>
  );
}
