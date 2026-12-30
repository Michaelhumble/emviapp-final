import test from 'node:test'
import assert from 'node:assert/strict'
import {englishPacket,inspect} from '../src/marketing/distribution.mjs'
import {ideas} from '../src/marketing/ideas.mjs'
import {channels} from '../src/marketing/engine.mjs'
import {campaign} from '../src/marketing/attribution.mjs'

test('silence, near-silence and clicks fail the audio gate',()=>{
  const pcm=new Float32Array(16000)
  for(const level of [0,0.001]){
    pcm.fill(level)
    pcm[200]=1
    assert.equal(inspect(pcm,16000).audible,false)
  }
  pcm.fill(0.2,0,8000)
  assert.equal(inspect(pcm,16000).audible,true)
})
test('all 120 English channel packets remain review-only and carry accurate tags',()=>{
  for(const item of ideas)for(const channel of channels){
    const p=englishPacket(item.id,channel,item.en,{audible:true})
    assert.equal(p.published,false)
    assert.equal(p.status,'review')
    assert.ok(p.caption.includes(item.en))
    const tag=campaign(new URL(p.url).search)
    assert.equal(tag.campaign_source,channel)
    assert.equal(tag.campaign_content,item.id+'_en')
  }
})
test('reject customer listings, silent media and unknown channels',()=>{
  for(const args of [['j123','facebook','copy',{audible:true}],['o01','facebook','copy',{audible:false}],['o01','other','copy',{audible:true}]])
    assert.throws(()=>englishPacket(...args))
})
