import test from 'node:test'
import assert from 'node:assert/strict'
import {pilotSummary,canApprove,consentCopy,PILOT_CONSENT_VERSION} from '../src/marketing/lab/sales-pilot.mjs'
import {readFileSync} from 'node:fs'
const now = Date.parse('2027-01-01T18:00:00Z')
const rows = [{id:'a',decision:'saved'},{id:'b',decision:'review'},{id:'c',decision:'saved'},{id:'d',decision:'saved'}]
const make=(lead,extra={})=>({id:lead,lead,state:'requested',language:'vi',version:PILOT_CONSENT_VERSION,until:new Date(now+60000).toISOString(),preference:'soon',preferred_at:null,time_zone:null,...extra})
test('only explicit, current requests associated with saved leads are eligible',()=>{
 const s=pilotSummary(rows,{used:1,requests:[make('a'),make('b'),make('c',{state:'closed'}),make('d',{until:new Date(now-1).toISOString()}),make('unknown'),make('a',{version:'human-v1'})]},now)
 assert.deepEqual(s.requests.map(r=>r.id),['a'])
 assert.equal(s.remaining,4)
 assert.equal(s.requested,1)
})
test('no selection without verification, capacity, current eligibility and valid response',()=>{
 const r=make('a'), s=pilotSummary(rows,{used:4,requests:[r]},now)
 assert.equal(canApprove(r,s,true),true)
 assert.equal(canApprove(r,s,false),false)
 assert.equal(canApprove(r,s,true,true),false)
 assert.equal(canApprove(make('b'),s,true),false)
 assert.equal(canApprove(r,pilotSummary(rows,{used:5,requests:[r]},now),true),false)
 assert.equal(pilotSummary(rows,{used:6,requests:[r]},now),null)
 assert.equal(pilotSummary(rows,null,now),null)
})
test('both languages disclose the optional AI voice and one-time invitation-channel callback',()=>{
 assert.match(consentCopy.en,/once using an AI voice/)
 assert.match(consentCopy.en,/optional/)
 assert.match(consentCopy.vi,/một lần vào số đó bằng giọng AI/)
 assert.match(consentCopy.vi,/tự nguyện/)
})
test('candidate cannot contact, publish or silently reuse a human request',()=>{
 const sql=readFileSync(new URL('../scripts/marketing/prelaunch/sales-pilot.sql',import.meta.url),'utf8')
 assert.match(sql,/i\.callback_state is distinct from 'requested'/)
 assert.match(sql,/i\.fingerprint=p\.fingerprint/)
 assert.match(sql,/used>=5 or verified is not true/)
 assert.match(sql,/agreed is not true/)
 assert.doesNotMatch(sql,/http_post|net\.http|send_sms|create_phone_call|insert into public\.jobs/i)
})
