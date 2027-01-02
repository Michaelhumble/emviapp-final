import test from 'node:test';
import assert from 'node:assert/strict';
import {calculate,EXAMPLE} from '../src/features/salon-intelligence/engine.mjs';
import {proceeds,studioMarkup,DEFAULTS} from '../src/features/salon-intelligence/studio.mjs';
test('cash proceeds use entered reserves only and can be negative',()=>{
 const r=calculate(EXAMPLE);
 assert.deepEqual(proceeds({...DEFAULTS,debt:'20000',fees:'10000',taxReserve:'25000'},r).value.net,[45000,95000,195000]);
 assert.equal(proceeds({...DEFAULTS,debt:'200000',fees:'0',taxReserve:'0'},r).value.net[0],-100000);
});
test('tax reserve does not assume rates or alter valuation',()=>{
 const r=calculate(EXAMPLE);
 assert.equal(proceeds({...DEFAULTS,state:'California'},r).value,null);
 assert.equal(proceeds({...DEFAULTS,debt:'500',fees:'0',taxReserve:''},r).errors.taxReserve,'required');
 assert.equal(proceeds({...DEFAULTS,debt:'500',fees:'-1',taxReserve:'0'},r).errors.fees,'number');
 assert.deepEqual(calculate({...EXAMPLE,state:'California',taxReserve:'20000'}).estimate,r.estimate);
});
test('suite, nonpositive earnings do not produce modeled cash',()=>{
 const r=calculate({...EXAMPLE,category:'suite'});
 assert.equal(proceeds({...DEFAULTS,debt:'0',fees:'0',taxReserve:'0'},r).value,null);
});
test('separate assets require confirmed costs',()=>{
 assert.equal(calculate({...EXAMPLE,assetCosts:''}).errors.assetCosts,'required');
});
test('both locales retain same unique controls, canonical destinations, state choices',()=>{
 for(const vi of [false,true]){
 const html=studioMarkup(vi,'local.webp');
 const ids=[...html.matchAll(/\sid="([^"]+)"/g)].map(x=>x[1]);
 assert.equal(new Set(ids).size,ids.length);
 for(const key of ['revenue','directSde','category','state','low','mid','high','taxReserve']) assert.ok(ids.includes('bs-'+key));
 assert.ok(html.includes('href="/sell-salon"'));assert.ok(html.includes('href="/salons"'));
 assert.ok(html.includes('California'));assert.ok(html.includes('Wyoming'));
 assert.ok(html.includes(vi?'Tiệm của bạn đáng giá bao nhiêu?':'Know what your salon is worth.'));
 assert.ok(!html.includes('form action='));
 }
});

import {readFileSync} from 'node:fs';
import {renderEntry,escapeHtml} from './public-entry-html.mjs';
test('SEO pre-rendered valuation page agrees with the interactive English studio',()=>{
 const pages=JSON.parse(readFileSync(new URL('../src/config/publicEntryPages.json',import.meta.url),'utf8'));
 const page=pages.valuation;
 const html=studioMarkup(false,'local.webp');
 const component=readFileSync(new URL('../src/pages/SalonWorth.tsx',import.meta.url),'utf8');
 const shell='<!doctype html><html lang="en"><head><title>Old</title></head><body><div id="root"></div></body></html>';
 const prerender=renderEntry(shell,page);
 assert.ok(html.includes('<h1>'+page.heading+'</h1>'));
 for(const sentence of page.intro.match(/[^.]+\./g)) assert.ok(html.includes(sentence.trim()));
 for(const [url] of page.links) assert.ok(html.includes('href="'+url+'"'));
 assert.ok(component.includes('entryPages.valuation.title'));
 assert.ok(component.includes('entryPages.valuation.description'));
 assert.ok(prerender.includes('<title>'+escapeHtml(page.title)+'</title>'));
 assert.ok(prerender.includes('https://www.emvi.app/salon-worth'));
 assert.equal((prerender.match(/rel="canonical"/g)||[]).length,1);
});
