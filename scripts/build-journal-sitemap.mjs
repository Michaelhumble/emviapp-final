import { readFileSync, writeFileSync, mkdirSync, readdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import assert from 'node:assert/strict';
import { entryBody, injectEntryBody, schemaTag, findArticleBodies, writePublicEntryPages } from './public-entry-html.mjs';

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

// Serve article-specific first-response metadata for the same SPA. Keep a single
// source of truth with the rendered JournalArticle; mark tags for Helmet to own.
if (!process.argv.includes('--public')) {
  const dist = resolve(root, 'dist');
  const html = readFileSync(resolve(dist, 'index.html'), 'utf8');
  const config = JSON.parse(readFileSync(resolve(root, 'vercel.json'), 'utf8'));
  const rewrites = config.rewrites.filter(r => r.destination?.startsWith('/journal-html/'));
  assert.equal(rewrites.length, blocks.length, 'Every article must have a static head rewrite');
  const assets = readdirSync(resolve(dist, 'assets'));
  const imports = new Map([...registry.matchAll(/^import (\w+) from ['"]@\/assets\/blog\/([^'"]+)['"];/gm)].map(m => [m[1], m[2]]));
  const esc = value => String(value).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  const value = (block, key) => {
    const raw = block.match(new RegExp('^    ' + key + ': (.*?),\\s*$', 'm'))?.[1];
    assert.ok(raw, 'Missing metadata ' + key);
    return JSON.parse(raw);
  };
  const meta = (attr, key, content) => '<meta data-rh="true" '+attr+'="'+esc(key)+'" content="'+esc(content)+'" />';
  const langs = new Set(['viec-lam-nail','mua-ban-salon','tuyen-dung','cong-dong','quan-ly-salon']);
  const paths = new Set();
  const articleBodies = findArticleBodies(resolve(root, 'src/pages/blog'));
  const journalLinks = [];
  let fullBodyCount = 0;
  for (const b of blocks) {
    const id = field(b, 'id'), url = field(b, 'url'), category = field(b, 'categorySlug');
    assert.ok(rewrites.some(r => r.source === url && r.destination === '/journal-html/'+id+'.html'), 'Missing article rewrite: '+url);
    const title = value(b, 'title'), description = value(b, 'description'), author = value(b, 'author');
    assert.ok(title.length > 5 && description.length > 20 && author === 'EmviApp Journal', 'Incomplete editorial metadata: '+id);
    const canonical = base+url, fullTitle = title.includes('EmviApp') ? title : title+' | EmviApp';
    const vi = langs.has(category);
    const published = id === 'ai-marketing-beauty-industry' ? undefined : field(b, 'publishedAt');
    const modified = field(b, 'updatedAt');
    let cover = '/emvi-heart-og.png';
    const imported = b.match(/^    image: (\w+),?$/m)?.[1];
    if (imported) {
      const name = imports.get(imported);
      assert.ok(name, 'Unknown cover import: '+imported);
      const dot = name.lastIndexOf('.'), stem = name.slice(0,dot), ext = name.slice(dot);
      // A shorter article name may be the prefix of another cover name.
      // Match the longest declared source stem, rather than treating the
      // other article's hashed asset as a second candidate.
      const declaredStems = [...imports.values()].filter(n => n.endsWith(ext)).map(n => n.slice(0,-ext.length));
      const matches = assets.filter(f => f.startsWith(stem+'-') && f.endsWith(ext) &&
        !declaredStems.some(other => other.length > stem.length && f.startsWith(other+'-')));
      if (matches.length === 1) cover = '/assets/'+matches[0];
      else console.warn('Journal static head: using branded fallback for '+id);
    }
    const schema = {'@context':'https://schema.org','@type':'BlogPosting',headline:title,description,url:canonical,mainEntityOfPage:{'@type':'WebPage','@id':canonical},inLanguage:vi?'vi':'en',articleSection:field(b,'category'),image:base+cover,...(published?{datePublished:published}:{}),...(modified?{dateModified:modified}:{}),author:{'@type':'Organization',name:author},publisher:{'@type':'Organization',name:'EmviApp',url:base}};
    const tags = [
      '<title>'+esc(fullTitle)+'</title>',
      meta('name','description',description),meta('name','author',author),
      '<link data-rh="true" rel="canonical" href="'+esc(canonical)+'" />',
      meta('property','og:title',fullTitle),meta('property','og:description',description),
      meta('property','og:type','article'),meta('property','og:url',canonical),
      meta('property','og:site_name','EmviApp'),meta('property','og:locale',vi?'vi_VN':'en_US'),
      meta('property','og:image',base+cover),
      meta('name','twitter:card','summary_large_image'),meta('name','twitter:title',fullTitle),
      meta('name','twitter:description',description),meta('name','twitter:image',base+cover),
      ...(published?[meta('property','article:published_time',published)]:[]),
      ...(modified?[meta('property','article:modified_time',modified)]:[]),
      meta('property','article:author',author),schemaTag(schema)
    ].join('\n    ');
    let page = html.replace(/<html lang="en">/,'<html lang="'+(vi?'vi':'en')+'">')
      .replace(/<title>[\s\S]*?<\/title>/i,'')
      .replace(/<meta\s+(?:name|property)="(?:description|author|og:[^"]+|twitter:[^"]+|article:[^"]+)"[^>]*>/gi,'')
      .replace(/<link\s+rel="canonical"[^>]*>/gi,'')
      .replace('</head>',tags+'\n  </head>');
    const body = articleBodies.get(id) || '';
    if (body) fullBodyCount++;
    const journey = field(b,'journey');
    const target = journey === 'hire' || (!journey && ['hiring-recruitment','salon-management','tuyen-dung','quan-ly-salon'].includes(category)) ? ['/post-job',vi?'Đăng tin tuyển thợ':'Post a job'] :
      journey === 'salons' || (!journey && ['mua-ban-salon','business-guide'].includes(category)) ? ['/salons',vi?'Xem tiệm':'Explore salons'] : ['/jobs',vi?'Tìm việc':'Find beauty jobs'];
    page = injectEntryBody(page,entryBody({heading:title,intro:description,author,lang:vi?'vi':'en',body,links:[['/blog',vi?'Tạp chí EmviApp':'EmviApp Journal'],['/blog/categories/'+category,field(b,'category')],target]}));
    journalLinks.push({url,title,date:modified||published||''});
    assert.equal((page.match(/<title>/g)||[]).length,1,'Duplicate title: '+id);
    assert.equal((page.match(/rel="canonical"/g)||[]).length,1,'Duplicate canonical: '+id);
    assert.ok(page.includes('href="'+esc(canonical)+'"')&&page.includes('content="'+esc(description)+'"'),'Missing initial metadata: '+id);
    assert.ok(!paths.has(id));paths.add(id);
    const dest = resolve(dist,'journal-html',id+'.html');
    mkdirSync(dirname(dest), {recursive:true});
    writeFileSync(dest,page);
  }
  const recentLinks=journalLinks.sort((a,b)=>b.date.localeCompare(a.date)).slice(0,12).map(a=>[a.url,a.title]);
  writePublicEntryPages(root,html,config,recentLinks);
  console.log('Journal static entry: '+paths.size+' article pages; '+fullBodyCount+' with exact literal article bodies.');
}

