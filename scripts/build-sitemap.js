#!/usr/bin/env node
// Include optional product overviews as well as the shared detail and legal pages.
const fs = require('node:fs');
const path = require('node:path');
const { domain, apps: registry } = require('../legal/registry.json');
const { apps } = require('../assets/apps.json');

const root = path.join(__dirname, '..');
const pages = [
  ['/', 'weekly', '1.0'],
  ...apps.flatMap(app => [app.links?.overview, app.links.detail]
    .filter(Boolean).map(url => [url, 'monthly', '0.8'])),
  ...registry.flatMap(app => ['policy', 'support']
    .map(type => [`/apps/${app.slug}/${type}.html`, 'monthly', '0.7']))
];

const entries = pages.map(([url, frequency, priority]) => {
  const file = path.join(root, url.endsWith('/') ? url + 'index.html' : url);
  const modified = fs.statSync(file).mtime.toISOString().slice(0, 10);
  return `   <url>
      <loc>${domain}${url}</loc>
      <lastmod>${modified}</lastmod>
      <changefreq>${frequency}</changefreq>
      <priority>${priority}</priority>
   </url>`;
});
fs.writeFileSync(path.join(root, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${entries.join('\n')}
</urlset>\n`);
fs.writeFileSync(path.join(root, 'sitemap.txt'), pages.map(([url]) => domain + url).join('\n') + '\n');
