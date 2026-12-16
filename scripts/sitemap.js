// Runs after `next build`: writes out/sitemap.xml listing every public page
// of the exported site (the .html files in ./out), so search engines find
// each category page. Pages that are not for search engines are left out.
const fs = require('fs');
const path = require('path');

const SITE_URL = 'https://www.tongkezhou.com';
const OUT = path.join(__dirname, '..', 'out');
const SKIP = new Set(['404', '500', 'admin', 'contact']);

const pages = fs
  .readdirSync(OUT)
  .filter((f) => f.endsWith('.html'))
  .map((f) => f.slice(0, -'.html'.length))
  .filter((name) => !SKIP.has(name))
  .map((name) => (name === 'index' ? '/' : `/${name}`))
  .sort((a, b) => (a === '/' ? -1 : b === '/' ? 1 : a.localeCompare(b)));

const today = new Date().toISOString().slice(0, 10);
const xml =
  '<?xml version="1.0" encoding="UTF-8"?>\n' +
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
  pages
    .map((p) => `  <url><loc>${SITE_URL}${p}</loc><lastmod>${today}</lastmod><priority>${p === '/' ? '1.0' : '0.8'}</priority></url>`)
    .join('\n') +
  '\n</urlset>\n';

fs.writeFileSync(path.join(OUT, 'sitemap.xml'), xml);
console.log(`[sitemap] wrote out/sitemap.xml with ${pages.length} pages`);
