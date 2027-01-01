import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,mkdir,readFile,writeFile,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {routeSeo,routeFile,metadataForPath,site} from '../src/config/staticRouteSeo.mjs';
import {renderRouteHtml,buildRouteSeo} from '../scripts/build-route-seo.mjs';
const template='<!doctype html><html><head><title>Old</title><meta name="description" content="old"><meta property="og:url" content="old"><link rel="canonical" href="old"><script type="module" src="/assets/main-123.js"></script></head><body><div id="root"></div></body></html>';
test('all routes get unique titles and correct self-canonical',()=>{
 const titles=new Set();
 for(const [route,meta] of Object.entries(routeSeo)){
  const html=renderRouteHtml(template,route);
  assert.equal((html.match(/<title>/g)||[]).length,1);
  assert.equal((html.match(/rel="canonical"/g)||[]).length,1);
  assert.ok(html.includes('href="'+site+route+'"'));
  assert.ok(html.includes('content="'+site+route+'"'));
  assert.ok(html.includes('src="/assets/main-123.js"'));
  assert.ok(html.includes('<div id="root"></div>'));
  assert.ok(!html.includes('content="old"'));
  titles.add(meta.title);
 }
 assert.equal(titles.size,Object.keys(routeSeo).length);
});
test('unknown dynamic routes do not inherit homepage canonical',()=>{assert.equal(metadataForPath('/jobs/unknown'),null);assert.throws(()=>renderRouteHtml(template,'/jobs/unknown'))});
test('trailing slash normalizes known routes',()=>assert.equal(metadataForPath('/hair/'),routeSeo['/hair']));
test('HTML text is escaped',()=>assert.match(renderRouteHtml(template,'/brows-lashes'),/Brow &amp; Lash/));
test('build generates all route documents, leaves generic fallback intact',async()=>{
 const dir=await mkdtemp(join(tmpdir(),'emvi-seo-'));
 try{await writeFile(join(dir,'index.html'),template);assert.equal(await buildRouteSeo(dir),12);
 for(const route of Object.keys(routeSeo))assert.ok((await readFile(join(dir,routeFile(route).slice(1)),'utf8')).includes('rel="canonical"'));
 assert.equal(await readFile(join(dir,'spa-fallback.html'),'utf8'),template);
 assert.ok((await readFile(join(dir,'index.html'),'utf8')).includes('href="'+site+'/"'));
 }finally{await rm(dir,{recursive:true,force:true})}
});
