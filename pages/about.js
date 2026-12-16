// pages/about.js — About and contact. The content is read at build time
// as well, so the text is in the HTML for search engines.
import React from 'react';
import AboutPageContent from '../components/AboutPage';
import Seo from '../components/Seo';
import { getAbout, DEFAULT_ABOUT, portraitImage } from '../lib/about';
import { buildCategories, personJsonLd, SITE_URL } from '../lib/seo';

export default function AboutPage({ about }) {
  const bio = about.bio?.en || DEFAULT_ABOUT.bio.en;
  const portrait = portraitImage(about).src;
  const person = {
    ...personJsonLd(),
    image: portrait.startsWith('http') ? portrait : `${SITE_URL}${portrait}`,
    description: bio,
    knowsAbout: ['Event photography', 'Trade fair photography', 'Sports photography', 'Videography'],
  };
  return (
    <>
      <Seo
        title="About"
        description={`${bio} — Kenzo Tong (Kezhou Tong, 童柯舟)`}
        path="/about"
        image={portrait}
        jsonLd={[
          { '@type': 'ProfilePage', '@id': `${SITE_URL}/about#page`, url: `${SITE_URL}/about`, mainEntity: { '@id': `${SITE_URL}/#person` } },
          person,
        ]}
      />
      <AboutPageContent initial={about} />
    </>
  );
}

export async function getStaticProps() {
  let about = DEFAULT_ABOUT;
  try {
    about = await getAbout();
  } catch (err) {
    console.warn('[about] content not readable at build time, using the defaults:', err.message);
  }
  return { props: { about, categories: await buildCategories() } };
}
