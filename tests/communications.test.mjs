import test from 'node:test'
import assert from 'node:assert/strict'
import {summarize,readTotals} from '../src/marketing/lab/communication.mjs'
import {demoReply} from '../src/marketing/lab/owner-flow.mjs'
const now=Date.parse('2026-12-30T12:00:00Z')
test('callback has separate affirmative choice',()=>{
 assert.equal(demoReply('request',{}),null)
 assert.equal(demoReply('request',{consent:true}).callback,'requested')
 assert.equal(demoReply('cancel').callback,'cancelled')
})
test('queue excludes old, closed and removed requests and prioritizes soonest expiry',()=>{
 const rows=['a','b','c','d'].map(id=>({id,decision:'saved'}))
 const calls=['a','b','c','d','e'].map((lead,i)=>({lead,state:i===1?'cancelled':'requested',until:new Date(now+(3-i)*5000).toISOString()}))
 const s=summarize(rows,{stages:{a:'waiting',b:'active',c:'waiting'},calls},now)
 assert.deepEqual(s.queue.map(c=>c.lead),['c','a'])
 assert.equal(s.waiting,2);assert.equal(s.active,1);assert.equal(s.ready,1)
})
test('reject malformed, stale or inconsistent snapshots and extra fields',()=>{
 const report={type:'emvi-30-v1',asOf:new Date(now).toISOString(),published:5,open:3,applications:9,hired:2}
 const read=x=>readTotals(JSON.stringify({...report,...x}),now)
 assert.deepEqual(read({}),report)
 for(const x of [{open:6},{hired:10},{applications:-2},{phone:'hidden'},{asOf:'2020-01-02'},{published:'22'}])assert.equal(read(x),null)
})
