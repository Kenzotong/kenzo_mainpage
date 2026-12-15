/** @type {import('next').NextConfig} */
// Static export: `npm run build` writes the whole site to ./out,
// which GitHub Pages serves as plain files. There is no server.
const defaults = require('./site.config');

module.exports = {
  output: 'export',
  images: { unoptimized: true },
  env: Object.fromEntries(
    Object.entries(defaults).map(([k, v]) => [k, process.env[k] || v])
  ),
};
