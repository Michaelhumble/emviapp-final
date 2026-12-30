import test from 'node:test'
import assert from 'node:assert/strict'
import {previewCards,englishVoice} from '../src/marketing/preview.mjs'

test('reel preparation retains original copy and never adds another CTA',()=>{
  for(const text of ['Saturday looks full. Which shift needs help? Post on EmviApp.',
    'Tiệm mình cần thêm thợ cuối tuần hả? Ghi rõ giờ làm trong tin đăng trên EmviApp để thợ dễ sắp xếp nha.']){
    const cards=previewCards(text)
    assert.equal(cards.map(c=>c.text).join(' '),text)
    assert.ok(cards.every(c=>c.text.length<=56&&c.ms>=1600))
  }
  assert.deepEqual(previewCards(''),[])
  assert.deepEqual(previewCards('a'.repeat(25)),[])
})
test('preview never selects a remote or non-English voice',()=>{
  const remote={localService:false,lang:'en-US'}
  const other={localService:true,lang:'vi-VN'}
  const local={localService:true,lang:'en-US'}
  assert.equal(englishVoice([remote,other]),null)
  assert.equal(englishVoice([remote,other,local]),local)
})
import {vietnameseVoices,matchingAudio} from '../src/marketing/preview.mjs'
test('local Vietnamese voices only, prioritizing explicitly labeled Southern voices',()=>{
  const vi={lang:'vi-VN',name:'Vietnamese',localService:true}
  const south={...vi,name:'Miền Nam'}
  assert.deepEqual(vietnameseVoices([vi,{...vi,localService:false},{...vi,lang:'en'},south]),[south,vi])
})
test('recorded previews cannot read stale copy',()=>{
  const audio='a'.repeat(1024)
  assert.equal(matchingAudio({text:'Chào',audio},'Edited'),null)
  assert.equal(matchingAudio({text:'Chào',audio},'Chào'),audio)
  assert.equal(matchingAudio({text:'Chào',audio:'bad'},'Chào'),null)
})
