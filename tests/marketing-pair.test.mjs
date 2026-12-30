import test from 'node:test'
import assert from 'node:assert/strict'
import {preparePair} from '../src/marketing/pair.mjs'
test('daily stories cover both audiences and repeated guided copy preserves edits',async()=>{
  const signal=new AbortController().signal
  const guard=async key=>assert.equal(key,'write')
  const drafts=await preparePair('2026-12-30',[],null,signal,guard)
  assert.deepEqual(drafts.map(x=>x.owner),[true,false])
  assert.notEqual(drafts[0].topic,drafts[1].topic)
  assert.ok(drafts.every(x=>x.en&&x.vi&&!x.approved))
  const again=await preparePair('2027-01-03',drafts,null,signal,guard)
  assert.deepEqual(again,drafts)
})
test('permission loss or cancellation prevents a pair from being returned',async()=>{
  let calls=0
  const c=new AbortController()
  await assert.rejects(preparePair('2026-12-30',[],null,c.signal,async()=>{
    if(++calls===3)throw Error('Paused')
  }),/Paused/)
  c.abort()
  await assert.rejects(preparePair('2026-12-30',[],null,c.signal,async()=>{}))
})
