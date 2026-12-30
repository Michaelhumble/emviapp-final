import test from 'node:test'
import assert from 'node:assert/strict'
import {ideas} from '../src/marketing/ideas.mjs'
import {campaign} from '../src/marketing/attribution.mjs'
import {eligible,research,promote,packet,pick,review,rewrite,channels,checkMetrics} from '../src/marketing/engine.mjs'

const job={id:'11111111-1111-1111-1111-111111111111',status:'active',seed_tag:null,created_at:new Date().toISOString(),updated_at:'v1',title:'Weekend gel 555-1234',location:'San Jose'}
const record={en:'One',vi:'Một',checked:true,permission:true,version:'v1',platform:'facebook'}
test('30 distinct pairs and all channel tags',()=>{
  assert.equal(new Set(ideas.map(i=>i.id)).size,30)
  assert.equal(ideas.filter(i=>i.owner).length,19)
  for(const i of ideas) for(const platform of channels){
    assert.ok(i.en&&i.vi&&i.en!==i.vi)
    const links=packet(i,{...i,platform}).split('\n').filter(l=>l.startsWith('https'))
    assert.equal(links.length,2)
    for(const l of links){
      const url=new URL(l)
      assert.equal(url.pathname,i.owner?'/post-job':'/jobs')
      assert.equal(campaign(url.search).campaign_source,platform)
      assert.ok(campaign(url.search).campaign_content.startsWith(i.id+'_'))
    }
  }
})
test('arbitrary tracking inputs discarded',()=>{
  assert.equal(campaign('?utm_source=foo'),null)
  assert.throws(()=>packet(ideas[0],{...record,platform:'bad'}))
})
test('stale, expired, seeded and inactive jobs excluded',()=>{
  for(const change of [{seed_tag:'demo'},{status:'closed'},{expires_at:'2020-01-01'},{created_at:'2020-01-01'},{expires_at:'bad'}])
    assert.equal(eligible({...job,...change}),false)
})
test('research counts local signals only',()=>{
  const sample=research([job,{...job,location:'Dallas'}])
  assert.deepEqual(sample.signals,[['Gel',1],['Weekend',1]])
  assert.ok(!packet(promote(job),{...promote(job),platform:'facebook'}).includes('555'))
})
test('stop, review, version and permission gates',()=>{
  const item=promote(job)
  assert.ok(review(item,record,false,job).approved)
  assert.throws(()=>review(item,record,true,job))
  for(const change of [{permission:false},{checked:false},{version:'old'},{vi:' '}])
    assert.throws(()=>review(item,{...record,...change},false,job))
  assert.throws(()=>review(item,record,false,{...job,status:'closed'}))
})
test('Pacific day shortlist is repeatable and skips approvals',()=>{
  const day='2026-12-30',items=pick(day,{})
  assert.deepEqual(items.map(i=>i.owner),[true,false])
  assert.deepEqual(items,pick(day,{}))
  assert.ok(!pick(day,{[items[0].id]:{approved:true}}).includes(items[0]))
})
test('count validation',()=>{
  const m={visits:2,signups:0,posts:0,applications:1,hires:1}
  assert.deepEqual(checkMetrics(m),m)
  for(const change of [{visits:-1},{posts:1.2},{hires:2}]) assert.throws(()=>checkMetrics({...m,...change}))
})
test('local model adapter rejects unavailable provider and customer prompts',async()=>{
  await assert.rejects(rewrite(ideas[0],undefined))
  await assert.rejects(rewrite(promote(job),undefined))
  let closed=false
  const model={availability:async()=>'available',create:async()=>({prompt:async()=>JSON.stringify(record),destroy(){closed=true}})}
  assert.deepEqual(await rewrite(ideas[0],model),{en:'One',vi:'Một'})
  assert.ok(closed)
})
