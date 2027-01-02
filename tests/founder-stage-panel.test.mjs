import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mountStageStatus} from '../src/marketing/lab/stage-status-panel.mjs';
import {checkedStageReadiness} from '../src/marketing/lab/stage-readiness.mjs';
import {readFileSync} from 'node:fs';
function element(){return {textContent:'',hidden:false,disabled:false,dataset:{},events:{},addEventListener(name,fn){this.events[name]=fn},click(){if(!this.disabled)return this.events.click?.()}}}
function root(){return {nodes:new Map(),innerHTML:'',querySelector(s){if(!this.nodes.has(s))this.nodes.set(s,element());return this.nodes.get(s)},replaceChildren(){this.cleared=true;this.nodes.clear()}}}
const flags={mode:'private-staging',readOnly:true,founderGate:'ready',schemaVersion:'0.7.0',providerCallsEnabled:false,paymentsEnabled:false,bookingConfirmationEnabled:false,publicationEnabled:false,tenantCount:0,enabledTenantCount:0,membershipCount:0};
const status={ok:true,paused:false,epoch:'one',permissions:['review']};
function rig(opts={}){
 let n=0;
 const db={supabaseUrl:'https://zuzjpgmmszztlcstulgd.supabase.co',rpc(){n++;return {async abortSignal(signal){if(opts.deferred)await opts.deferred(signal);return {data:opts.fail?null:flags,error:opts.fail?{message:'raw secret'}:null}}}}};
 const host=root();
 const client={stageReadiness:(epoch,signal)=>checkedStageReadiness(db,epoch,signal,()=>Promise.resolve(opts.gate??status))};
 const dispose=mountStageStatus(host,{client,epoch:opts.allowed===false?null:'one',allowed:opts.allowed!==false,ttl:opts.ttl??60000});
 return {host,dispose,calls:()=>n,el:k=>host.querySelector('[data-stage="'+k+'"]')};
}
test('panel starts idle; requires intentional click; reads real adapter and renders count',async()=>{const r=rig();try{assert.equal(r.calls(),0);assert.equal(r.el('status').textContent,'Not checked');await r.el('check').click();assert.equal(r.calls(),1);assert.equal(r.el('status').textContent,'Connected · founder gate verified');assert.equal(r.el('metrics').hidden,false);assert.equal(r.el('tenantCount').textContent,'0');assert.equal(r.el('version').textContent,'Schema 0.7.0')}finally{r.dispose()}});
test('English/Vietnamese switches without network or losing metrics',async()=>{const r=rig();try{await r.el('check').click();r.el('language').click();assert.equal(r.el('status').textContent,'Đã kết nối · đã xác minh quyền founder');assert.equal(r.el('tenantCount').textContent,'0');assert.equal(r.calls(),1);r.el('language').click();assert.equal(r.el('status').textContent,'Connected · founder gate verified')}finally{r.dispose()}});
test('locked state cannot request',async()=>{const r=rig({allowed:false});try{assert(r.el('check').disabled);await r.el('check').click();assert.equal(r.calls(),0);assert(r.el('metrics').hidden)}finally{r.dispose()}});
test('RPC failure hides metrics and never renders raw details',async()=>{const r=rig({fail:true});try{await r.el('check').click();assert(r.el('metrics').hidden);assert(!r.el('status').textContent.includes('raw secret'));assert.match(r.el('status').textContent,/unavailable/)}finally{r.dispose()}});
test('paused server gate prevents RPC even if panel looks enabled',async()=>{const r=rig({gate:{...status,paused:true}});try{await r.el('check').click();assert.equal(r.calls(),0);assert(r.el('metrics').hidden)}finally{r.dispose()}});
test('verified snapshot expires without a background call',async()=>{const r=rig({ttl:20});try{await r.el('check').click();await new Promise(resolve=>setTimeout(resolve,60));assert.equal(r.el('status').textContent,'Status expired. Check connection again.');assert(r.el('metrics').hidden);assert.equal(r.calls(),1)}finally{r.dispose()}});
test('unmount aborts in-flight read and prevents stale render',async()=>{let aborted=false,started;const start=new Promise(r=>started=r);const r=rig({deferred:signal=>new Promise((resolve,reject)=>{signal.addEventListener('abort',()=>{aborted=true;reject(Error('abort'))},{once:true});started()})});const p=r.el('check').click();await start;r.dispose();await p;assert(aborted);assert(r.host.cleared)});
test('actual Founder source mounts keyed card and dedicated client method',()=>{const shell=readFileSync(new URL('../src/marketing/lab/FounderShell.jsx',import.meta.url),'utf8');const client=readFileSync(new URL('../src/marketing/lab/founder-client.mjs',import.meta.url),'utf8');assert.match(shell,/<FounderStageStatus key=\{reviewMode&&policy.permissions.includes\('review'\)\?policy.epoch:'stage-locked'\}/);assert.match(client,/stageReadiness\(expected,signal\)\{return checkedStageReadiness\(db,expected,signal,requestSignal=>control\(db,'status',\{\},requestSignal\)\)\}/);assert.match(client,/if\(name!=='marketing_control'&&name!=='marketing_daily_inbox'&&name!=='marketing_vi_sample'\)/)});
