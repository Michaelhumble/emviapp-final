import test from 'node:test'
import assert from 'node:assert/strict'
import {inboxStories} from '../src/marketing/inbox.mjs'
import {storyAudience} from '../src/marketing/story-id.mjs'
import {founderClient} from '../src/marketing/lab/founder-client.mjs'
const draft={topic:'Weekend',en:'Weekend appointments',vi:'Lịch cuối tuần',shot:'Calendar',
  source:'https://www.bls.gov/ooh/',fact:'Background',approved:true,receipt:'fake',id:'o01'}
const row={day:'2026-12-30',batch:crypto.randomUUID(),drafts:[draft,{...draft,topic:'Closing'}]}
test('pair imports preserve audiences and IDs without granting approval',()=>{
  const items=inboxStories([row])
  assert.deepEqual(items.map(x=>storyAudience(x.id).owner),[true,false])
  assert.deepEqual(items,inboxStories([row]))
  assert.ok(items.every(x=>!x.approved&&!x.receipt&&x.id!=='o01'))
})
test('inbox rejects partial pairs and unsafe links',()=>{
  assert.throws(()=>inboxStories([{...row,drafts:[draft]}]))
  assert.throws(()=>inboxStories([{...row,drafts:[draft,{...draft,source:'https://bls.gov.example.com/'}]}]))
})
test('browser can read the inbox but cannot deposit a pair',()=>{
  const client=founderClient({rpc:n=>n})
  assert.equal(client.rpc('marketing_daily_inbox',{}),'marketing_daily_inbox')
  assert.throws(()=>client.rpc('deposit_pair',{}))
})
