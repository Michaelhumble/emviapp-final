import {test} from 'node:test'
import assert from 'node:assert/strict'
import {researchBrief,topics,recommend,writeStory} from '../src/marketing/research.mjs'
import {createStoryId} from '../src/marketing/story-id.mjs'
import {review,packet,channels} from '../src/marketing/engine.mjs'
import {campaign} from '../src/marketing/attribution.mjs'
import {englishPacket} from '../src/marketing/distribution.mjs'
import {scenes} from '../src/marketing/reel.mjs'

const signal=new AbortController().signal
const now=Date.parse('2026-12-30T20:00:00Z')
const row=(props={})=>({id:crypto.randomUUID(),title:'Nail tech weekends secret@example.com',location:'San Jose, CA',status:'active',seed_tag:null,created_at:'2026-12-20',...props})
const fake=(response,onPrompt=()=>{})=>({availability:async()=>'available',create:async()=>({
  prompt:async text=>{onPrompt(text);return JSON.stringify(response)},destroy(){}
})})

test('deduplicate and restrict counting to recent, active local nail jobs',()=>{
  const valid=row()
  const briefs=researchBrief([valid,valid,row({title:'Cần thợ nail cuối tuần, ca tối'}),
    row({title:'Hair stylist, weekends'}),row({location:'Houston'}),row({seed_tag:'demo'}),
    row({status:'inactive'}),row({created_at:'2026-10-10',expires_at:'2027-01-01'}),row({expires_at:'2026-12-29'})],now)
  assert.equal(briefs[0].key,'weekend')
  assert.equal(briefs[0].count,2)
  assert.equal(briefs[0].sample,2)
  assert.equal(briefs[1].count,1)
  assert.ok(!JSON.stringify(briefs).includes('secret'))
})
test('no local evidence still gives eight bilingual guided stories, all unapproved',async()=>{
  const distinct=new Set()
  for(const b of researchBrief([],now))for(const owner of [true,false]){
    const story=await writeStory(b,owner,null,signal)
    assert.equal(story.evidence.sample,0)
    assert.ok(story.evidence.url.startsWith('https://'))
    assert.equal(story.approved,undefined)
    assert.notEqual(story.en,story.vi)
    distinct.add(story.en)
    const item={...story,id:createStoryId(owner)}
    for(const platform of channels){
      const r=review(item,{...story,checked:true,platform},false)
      assert.ok(scenes(item,r,'en').length>1)
      assert.ok(scenes(item,r,'vi').length>1)
      assert.ok(packet(item,r).includes(item.id+'_vi'))
      const p=englishPacket(item.id,platform,story.en,{audible:true})
      const url=new URL(p.url)
      assert.equal(url.pathname,owner?'/post-job':'/jobs')
      assert.equal(campaign(url.search).campaign_content,item.id+'_en')
      assert.equal(p.published,false)
    }
  }
  assert.equal(distinct.size,8)
})
test('analyst only selects among supported topics and cannot inject counts',async()=>{
  const briefs=researchBrief([row()],now)
  const key=await recommend(briefs,fake({key:'weekend',count:999},p=>assert.ok(!p.includes('secret'))),signal)
  assert.equal(key,'weekend')
  assert.equal(briefs[0].count,1)
  await assert.rejects(recommend(briefs,fake({key:'evening'}),signal))
  await assert.rejects(recommend(briefs,fake({key:'unknown'}),signal))
})
test('writer receives curated angles, never raw listings and returns only copy',async()=>{
  const [b]=researchBrief([row()],now)
  const text={en:'Working Saturdays? Ask about the closing shift.',vi:'Làm thứ Bảy hả? Hỏi thử tiệm mấy giờ đóng cửa nha.'}
  const s=await writeStory(b,true,fake({...text,approved:true},p=>assert.ok(!p.includes('secret'))),signal)
  assert.equal(s.en,text.en)
  assert.equal(s.approved,undefined)
  for(const extra of [' guaranteed',' https://example.org',' 999',' fake@email.org'])
    await assert.rejects(writeStory(b,true,fake({...text,en:text.en+extra}),signal))
})
test('pause and absent model never silently produce AI-labeled work',async()=>{
  const [b]=researchBrief([],now)
  await assert.rejects(writeStory(b,true,null,AbortSignal.abort()))
  await assert.rejects(writeStory(b,true,{},signal),/unavailable/)
  await assert.rejects(writeStory({...b,count:1},true,null,signal))
})
