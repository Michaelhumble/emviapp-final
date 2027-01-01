import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makePreviewHandler } from '../api/sunshine5-preview.mjs';
import { handler } from '../supabase/functions/sunshine5-core/http.ts';
const config={environment:'preview',enabled:'true',url:'https://fixture.supabase.co/functions/v1/sunshine5-core-beta',key:'test-only'};
const handle=handler({enabled:()=>true});
const proxy=makePreviewHandler(config,async(url,init)=>handle(new Request(url,init)));
const input={message:'Anh muốn sang tiệm nail.',language:'vi',channel:'chat',history:[]};
const request=(body=input,other={})=>new Request('https://test.example/api/sunshine5-preview',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body),...other});
test('preview bridge does not activate outside preview', async()=>{
  const f=makePreviewHandler({...config,environment:'production'},async()=>{throw Error('must not call')});
  assert.equal((await f(request())).status,404);
});
test('both channels actually invoke the same handler in the fixed probe', async()=>{
  const r=await proxy(new Request('https://test.example/api/sunshine5-preview'));
  const j=await r.json();assert.equal(r.status,200);assert.equal(j.parity,true);assert.equal(j.chatIntent,'sell');assert.equal(j.voiceIntent,'sell');assert.equal(j.saved,false);
});
test('chat uses identical brain answer; caller credentials are not forwarded', async()=>{
  const f=makePreviewHandler(config,async(url,init)=>{
    assert.equal(init.redirect,'error');assert.equal(init.headers.Authorization,'Bearer test-only');assert.equal(init.headers.apikey,'test-only');
    return handle(new Request(url,init));
  });
  const r=await f(request(input,{headers:{'Content-Type':'application/json',Authorization:'untrusted'}})); assert.equal(r.status,200);
  const a=await r.json();assert.equal(a.intent,'sell');assert.equal(a.published,false);
  assert.equal(r.headers.get('cache-control'),'no-store');
});
test('reject cross-site, voice injection, malformed, large or non-JSON requests',async()=>{
  assert.equal((await proxy(request(input,{headers:{'Content-Type':'application/json',origin:'https://other.example'}}))).status,403);
  assert.equal((await proxy(request({...input,channel:'voice'}))).status,400);
  assert.equal((await proxy(request({...input,call:{id:'forbidden'}}))).status,400);
  assert.equal((await proxy(request({...input,message:'x'.repeat(20000)}))).status,413);
  assert.equal((await proxy(request(input,{headers:{'Content-Type':'text/plain'}}))).status,415);
});
test('bad endpoint or false upstream write receipt fails closed',async()=>{
  const bad=makePreviewHandler({...config,url:'https://other.example/steal'},async()=>{throw Error('must not call')});
  assert.equal((await bad(request())).status,502);
  const fake=makePreviewHandler(config,async()=>Response.json({version:'5.0.0-beta.1',mode:'guidance',saved:true,published:false,reply:'saved',ctaButtons:[]}));
  assert.equal((await fake(request())).status,502);
});
test('standalone Vercel ingress contract matches central edge validation',async()=>{
  const {parseInput}=await import('../supabase/functions/sunshine5-core/brain.ts');
  const {parsePreviewInput}=await import('../api/sunshine5-preview.mjs');
  for(const v of [input,{...input,message:'  hello  ',history:[{role:'user',text:'   first  '}]},{...input,call:{}},{...input,channel:'sms'},{...input,history:[{role:'system',text:'invalid'}]},{...input,message:'x'.repeat(1001)},{...input,history:Array(7).fill({role:'user',text:'a'})}]){
    let a,b;try{a=parseInput(v)}catch{a='reject'}try{b=parsePreviewInput(v)}catch{b='reject'}
    assert.deepEqual(a,b);
  }
});
