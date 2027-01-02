import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { renderEntry, literalArticleBody, entryBody, schemaTag } from './public-entry-html.mjs';

const root = new URL('../', import.meta.url);
const pages = JSON.parse(readFileSync(new URL('src/config/publicEntryPages.json',root),'utf8'));
const config = JSON.parse(readFileSync(new URL('vercel.json',root),'utf8'));
const shell = '<!doctype html><html lang="en"><head><title>Generic</title><meta name="description" content="generic"/><meta property="og:url" content="wrong"/></head><body><div id="root"></div><script type="module" src="/assets/app.js"></script></body></html>';
test('all priority public entrypoints have self-canonical initial HTML and visible real headings',()=>{
  for(const [key,page] of Object.entries(pages)){
    const result=renderEntry(shell,page);
    assert.equal((result.match(/<title>/g)||[]).length,1);
    assert.equal((result.match(/rel="canonical"/g)||[]).length,1);
    assert.ok(result.includes('https://www.emvi.app'+page.path));
    assert.ok(result.includes('<h1 '));
    assert.ok(result.includes('application/ld+json'));
    assert.ok(result.includes('/assets/app.js'));
    assert.ok(result.includes('href="'+page.links[0][0]+'"'));
    const match=config.rewrites.findIndex(r=>r.source===page.path&&r.destination==='/entry-html/'+key+'.html');
    assert.ok(match>=0 && match<config.rewrites.findIndex(r=>r.destination==='/index.html'));
  }
});
test('literal article rendering copies only safe, approved static source content',()=>{
  const id='top-10-cities-nail-technicians-2025';
  const source=readFileSync(new URL('src/pages/blog/'+id+'.tsx',root),'utf8');
  const result=literalArticleBody(source,id);
  assert.match(result,/<h2 id="journal-section-1">Choose your must-haves<\/h2>/);
  assert.match(result,/Talk before you move/);
  assert.equal((result.match(/<p>/g)||[]).length,5);
  assert.equal(literalArticleBody('<JournalArticle articleId="other"><p>{dangerous()}</p></JournalArticle>','other'),'');
  assert.equal(literalArticleBody('<JournalArticle articleId="other"><p>{"<script>bad</script>"}</p></JournalArticle>','other'),'<p>&lt;script&gt;bad&lt;/script&gt;</p>');
  assert.equal(literalArticleBody(source,'different'),'');
  assert.throws(()=>entryBody({heading:'Hello',intro:'World',links:[['https://evil.test','bad']]}));
  assert.ok(!schemaTag({text:'</script><script>bad'}).includes('</script><script>'));
});
test('the observed bad artist city has explicit noindex and no catch-all canonical',()=>{
  assert.ok(config.headers.some(h=>h.source==='/artists/nails/x-tx'&&h.headers.some(z=>z.key==='X-Robots-Tag'&&z.value.includes('noindex'))));
  const global=readFileSync(new URL('src/components/seo/GlobalSEOInjection.tsx',root),'utf8');
  assert.doesNotMatch(global,/<link|<BaseSEO|<title>/);
  const hire=readFileSync(new URL('src/pages/PostJobFree.tsx',root),'utf8');
  assert.match(hire,/rel="canonical" href="https:\/\/www\.emvi\.app\/post-job"/);
});
