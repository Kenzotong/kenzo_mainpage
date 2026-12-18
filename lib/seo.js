// lib/seo.js — what search engines and link previews see.
// The site is static and its content comes from Supabase, so the pages
// fetch it at build time (getStaticProps) and write it into the HTML;
// the browser then refreshes it as before.
import { DEFAULT_CATEGORIES, getCategories } from './categories';

export const SITE_URL = 'https://www.tongkezhou.com';
export const SITE_NAME = 'Kenzo Tong';
export const PERSON = {
  name: 'Kenzo Tong',
  alternateName: ['Kezhou Tong', '童柯舟'],
  jobTitle: 'Photographer',
  sameAs: ['https://www.instagram.com/kenzo_tong/'],
};

export const DEFAULT_DESCRIPTION =
  'Kenzo Tong (Kezhou Tong, 童柯舟) — event, trade fair and sports photographer and videographer based in Germany. ' +
  'Trade fairs such as Hannover Messe, IFA, Intersolar and Gamescom, and the BWF YONEX German Open. ' +
  '旅居德国的展会、活动与体育摄影师。';

// Where the photos' licence terms are and how to license one (for the
// license / acquireLicensePage fields of every ImageObject).
export const LICENSE_URL = `${SITE_URL}/license`;
export const ACQUIRE_LICENSE_URL = `${SITE_URL}/license#licensing`;

export const DEFAULT_IMAGE = '/images/Kenzo.jpg';

export const absoluteUrl = (path = '/') => (/^https?:/i.test(path) ? path : `${SITE_URL}${path}`);

// The categories as they are at build time, for the navigation in the HTML.
export async function buildCategories() {
  try {
    const list = await getCategories();
    return list.length ? list : DEFAULT_CATEGORIES;
  } catch (err) {
    console.warn('[seo] categories not readable at build time, using the defaults:', err.message);
    return DEFAULT_CATEGORIES;
  }
}

export function personJsonLd() {
  return {
    '@type': 'Person',
    '@id': `${SITE_URL}/#person`,
    name: PERSON.name,
    alternateName: PERSON.alternateName,
    jobTitle: PERSON.jobTitle,
    url: `${SITE_URL}/about`,
    image: absoluteUrl(DEFAULT_IMAGE),
    sameAs: PERSON.sameAs,
    homeLocation: { '@type': 'Country', name: 'Germany' },
  };
}

export function websiteJsonLd() {
  return {
    '@type': 'WebSite',
    '@id': `${SITE_URL}/#website`,
    url: `${SITE_URL}/`,
    name: SITE_NAME,
    alternateName: '童柯舟 · 摄影',
    inLanguage: ['en', 'zh-CN'],
    publisher: { '@id': `${SITE_URL}/#person` },
  };
}
