import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import assert from 'node:assert/strict';

// The article registry is intentionally declarative. Read literals, never execute app
// code or import the browser bundles into the build process.
const root = fileURLToPath(new URL('../', import.meta.url));
const registry = readFileSync(resolve(root, 'src/data/blogArticles.ts'), 'utf8');
const array = registry.match(/export const BLOG_ARTICLES: BlogArticle\[\] = \[([\s\S]*?)^\];/m)?.[1];
assert.ok(array, 'Journal registry declaration must be present');
const blocks = [...array.matchAll(/^  \{\s*\n([\s\S]*?)^  \},?\s*$/gm)].map(match => match[1]);
assert.ok(blocks.length > 0, 'Journal registry must contain article objects');
const field = (block, name) => {
  const re = new RegExp('^    ' + name + ': [\\\'"]([^\\\'"]+)[\\\'"],?\\s*$', 'm');
  return block.match(re)?.[1];
};
const allIds = [...array.matchAll(/^    id:/gm)];
assert.equal(blocks.length, allIds.length, 'Every registered article must be represented');
const seen = new Set(), categories = new Set(), ids = new Set();
const base = 'https://www.emvi.app';
const rows = blocks.map(block => {
  const id = field(block, 'id');
  const url = field(block, 'url');
  const category = field(block, 'categorySlug');
  const updated = field(block, 'updatedAt');
  assert.ok(id && !ids.has(id), 'Missing or duplicated article id'); ids.add(id);
  assert.ok(url && /^\/blog\/(?:[a-z0-9-]+\/)?[a-z0-9-]+$/.test(url), 'Invalid canonical article URL: ' + url);
  assert.ok(!seen.has(url), 'Duplicate canonical article URL: ' + url); seen.add(url);
  assert.ok(category && /^[a-z0-9-]+$/.test(category), 'Missing or invalid category'); categories.add(category);
  if (updated) assert.ok(/^\d{4}-\d{2}-\d{2}$/.test(updated) && !Number.isNaN(Date.parse(updated)), 'Invalid editorial update date');
  return {url, updated};
});
const urls = [{url: '/blog'}, ...[...categories].sort().map(category => ({url: '/blog/categories/' + category})), ...rows.sort((a,b) => a.url.localeCompare(b.url))];
assert.equal(new Set(urls.map(row => row.url)).size, urls.length, 'Duplicate sitemap location');
const xml = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
  urls.map(({url,updated}) => '  <url><loc>' + base + url + '</loc>' + (updated ? '<lastmod>'+updated+'</lastmod>' : '') + '</url>').join('\n') + '\n</urlset>\n';
const out = resolve(root, process.argv.includes('--public') ? 'public/blog-sitemap.xml' : 'dist/blog-sitemap.xml');
mkdirSync(dirname(out), {recursive: true});
writeFileSync(out, xml);
console.log('Journal sitemap: ' + rows.length + ' articles, ' + categories.size + ' categories, ' + urls.length + ' unique URLs.');
