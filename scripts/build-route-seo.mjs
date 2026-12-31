import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';
import {site,routeSeo,routeFile} from '../src/config/staticRouteSeo.mjs';
const escapeHtml=value=>String(value).replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
const managedMeta=/\b(?:name|property)\s*=\s*["'](?:description|og:title|og:description|og:url|og:type|og:image|twitter:title|twitter:description|twitter:card|twitter:image)["']/i;
export function renderRouteHtml(template,path){
  const meta=routeSeo[path];
  if(!meta)throw Error('Unknown static SEO route');
  if(!/<\/head\s*>/i.test(template))throw Error('Missing document head');
  const url=site+(path==='/'?'/':path);
  const tag=(attr,key,value)=>'<meta data-rh="true" '+attr+'="'+key+'" content="'+escapeHtml(value)+'" />';
  return template.replace(/<head\b[^>]*>[\s\S]*?<\/head\s*>/i,head=>{
    const clean=head
      .replace(/<title\b[^>]*>[\s\S]*?<\/title\s*>/gi,'')
      .replace(/<meta\b[^>]*>/gi,t=>managedMeta.test(t)?'':t)
      .replace(/<link\b[^>]*>/gi,t=>/\brel\s*=\s*["']canonical["']/i.test(t)?'':t);
    const image=site+'/icons/emvi-master-512.png?v=2025-10-27';
    const tags=[
      '<title>'+escapeHtml(meta.title)+'</title>',
      tag('name','description',meta.description),
      '<link data-rh="true" rel="canonical" href="'+escapeHtml(url)+'" />',
      tag('property','og:title',meta.title),tag('property','og:description',meta.description),
      tag('property','og:type','website'),tag('property','og:url',url),tag('property','og:image',image),
      tag('name','twitter:card','summary_large_image'),tag('name','twitter:title',meta.title),
      tag('name','twitter:description',meta.description),tag('name','twitter:image',image),
    ].join('\n    ');
    return clean.replace(/<\/head\s*>/i,'\n    '+tags+'\n  </head>');
  });
}
export async function buildRouteSeo(dist='dist'){
  const template=await readFile(join(dist,'index.html'),'utf8');
  await mkdir(join(dist,'seo-pages'),{recursive:true});
  // Keep the generic SPA response separate; Vercel serves the root index directly.
  await writeFile(join(dist,'spa-fallback.html'),template,'utf8');
  await writeFile(join(dist,'index.html'),renderRouteHtml(template,'/'),'utf8');
  for(const path of Object.keys(routeSeo)){
    await writeFile(join(dist,routeFile(path).slice(1)),renderRouteHtml(template,path),'utf8');
  }
  return Object.keys(routeSeo).length;
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  buildRouteSeo(process.argv[2]||'dist').then(n=>console.log('Generated '+n+' route-specific SEO documents')).catch(e=>{console.error(e.message);process.exitCode=1});
}
