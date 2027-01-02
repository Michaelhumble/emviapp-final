import assert from 'node:assert/strict';
import { readFileSync, writeFileSync, mkdirSync, readdirSync } from 'node:fs';
import { resolve, dirname } from 'node:path';

const base = 'https://www.emvi.app';
export const escapeHtml = value => String(value).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
const esc = escapeHtml;
const json = value => JSON.stringify(value).replace(/</g, '\\u003c').replace(/>/g, '\\u003e').replace(/&/g, '\\u0026');
export const schemaTag = value => '<script data-rh="true" type="application/ld+json">'+json(value)+'</script>';
const tag = (key,value,property=false) => '<meta data-rh="true" '+(property?'property':'name')+'="'+esc(key)+'" content="'+esc(value)+'" />';

export function entryBody({ heading, intro, links, body = '', author, lang = 'en' }) {
  assert.ok(heading && intro);
  const items = links.map(([path,label]) => {
    assert.match(path, /^\/[a-z0-9/?=&-]*$/);
    return '<li><a href="'+esc(path)+'">'+esc(label)+'</a></li>';
  }).join('');
  return '<main lang="'+lang+'" style="max-width:58rem;margin:3rem auto;padding:0 1.5rem;line-height:1.65;color:#201b2c;background:#fff"><a href="/">EmviApp</a><h1 style="font-family:Playfair Display,Georgia,serif;font-size:clamp(2rem,5vw,3.4rem);line-height:1.15">'+esc(heading)+'</h1><p>'+esc(intro)+'</p>'+(author?'<p>'+esc(author)+'</p>':'')+body+'<nav aria-label="'+(lang==='vi'?'Đọc thêm':'Explore EmviApp')+'"><ul>'+items+'</ul></nav></main>';
}

export function injectEntryBody(html, body) {
  assert.equal((html.match(/<div id="root"><\/div>/g)||[]).length,1,'Expected empty application root');
  return html.replace('<div id="root"></div>', '<div id="root">'+body+'</div>');
}

export function renderEntry(html,page,extraBody='') {
  const canonical=base+page.path;
  const schema={ '@context':'https://schema.org','@type':'WebPage',name:page.heading,description:page.description,url:canonical,isPartOf:{'@type':'WebSite',name:'EmviApp',url:base} };
  const metadata=[
    '<title>'+esc(page.title)+'</title>',tag('description',page.description),
    '<link data-rh="true" rel="canonical" href="'+esc(canonical)+'" />',
    tag('og:title',page.title,true),tag('og:description',page.description,true),tag('og:type','website',true),tag('og:url',canonical,true),
    tag('og:site_name','EmviApp',true),tag('og:image',base+'/emvi-heart-og.png',true),
    tag('twitter:card','summary_large_image'),tag('twitter:title',page.title),tag('twitter:description',page.description),
    tag('twitter:image',base+'/emvi-heart-og.png'),schemaTag(schema)
  ].join('\n');
  const result=html.replace(/<title>[\s\S]*?<\/title>/i,'')
    .replace(/<meta\s+(?:name|property)="(?:description|og:[^"]+|twitter:[^"]+)"[^>]*>/gi,'')
    .replace(/<link\s+rel="canonical"[^>]*>/gi,'').replace('</head>',metadata+'\n</head>');
  return injectEntryBody(result,entryBody({...page,body:extraBody}));
}

// Only serialize the exact literal paragraphs/headings from the approved JournalArticle.
// Never execute TSX or interpret an arbitrary expression. Unsupported articles retain
// their truthful title, description and navigation, and render fully in the SPA.
export function literalArticleBody(source,id) {
  const match=source.match(/<JournalArticle articleId="([a-z0-9-]+)">([\s\S]*?)<\/JournalArticle>/);
  if (!match || match[1]!==id) return '';
  const raw=match[2].trim();
  const regex=/<(p|h2|h3)(?: id="(journal-section-[0-9]+)")?>\{("(?:[^"\\]|\\.)*")\}<\/\1>/g;
  let pos=0, result='';
  for (const m of raw.matchAll(regex)) {
    if(raw.slice(pos,m.index).trim())return '';
    let value;try{value=JSON.parse(m[3]);}catch{return '';}
    if(typeof value!=='string')return '';
    result+='<'+m[1]+(m[2]?' id="'+m[2]+'"':'')+'>'+esc(value)+'</'+m[1]+'>';
    pos=m.index+m[0].length;
  }
  return raw.slice(pos).trim()?'':result;
}

export function findArticleBodies(directory) {
  const bodies=new Map();
  function walk(dir) {
    for(const entry of readdirSync(dir,{withFileTypes:true})) {
      const path=resolve(dir,entry.name);
      if(entry.isDirectory())walk(path);
      else if(entry.name.endsWith('.tsx')){
        const source=readFileSync(path,'utf8');
        const id=source.match(/<JournalArticle articleId="([a-z0-9-]+)">/)?.[1];
        if(!id)continue;
        const body=literalArticleBody(source,id);
        if(!body)continue;
        // Ambiguous source is not safe to pre-render.
        bodies.set(id,bodies.has(id)?'':body);
      }
    }
  }
  walk(directory);return bodies;
}

export function writePublicEntryPages(root, html, config, articleLinks) {
  const pages=JSON.parse(readFileSync(resolve(root,'src/config/publicEntryPages.json'),'utf8'));
  for(const [key,page] of Object.entries(pages)){
    const path='/entry-html/'+key+'.html';
    assert.ok(config.rewrites.some(r=>r.source===page.path&&r.destination===path),'Missing public entry rewrite: '+page.path);
    const links=key==='journal'?[...page.links,...articleLinks]:page.links;
    const dest=resolve(root,'dist',path.slice(1));
    mkdirSync(dirname(dest),{recursive:true});
    writeFileSync(dest,renderEntry(html,{...page,links}));
  }
  assert.ok(config.rewrites.some(r=>r.source==='/post-job/nails'&&r.destination==='/entry-html/hire.html'));
}
