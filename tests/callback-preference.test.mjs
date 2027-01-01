import test from 'node:test'
import assert from 'node:assert/strict'
import {callbackPreference,demoCallback,initialZone,preferenceLabel,validPreference} from '../src/marketing/lab/callback-preference.mjs'
import {pilotSummary,canApprove,PILOT_CONSENT_VERSION} from '../src/marketing/lab/sales-pilot.mjs'
import {readFileSync} from 'node:fs'
const now=Date.parse('2027-01-01T18:00:00Z')
const exp='2027-01-07T18:00:00Z'
const soon=callbackPreference('soon','','',now)
const schedule=callbackPreference('schedule','2027-01-02T14:00','America/Los_Angeles',now,exp)
test('soon is a preference, all other choices need explicit date and allowed time zone',()=>{
 assert.deepEqual(soon,{preference:'soon',preferred_at:null,time_zone:null})
 assert.equal(callbackPreference('','','',now),null)
 assert.equal(callbackPreference('schedule','2027-01-02T14:00','UTC',now),null)
 assert.equal(callbackPreference('schedule','2027-01-02T14:00','America/Los_Angeles',now,exp).preferred_at,'2027-01-02T22:00:00.000Z')
 assert.equal(callbackPreference('schedule','2027-01-02T14:00','America/New_York',now,exp).preferred_at,'2027-01-02T19:00:00.000Z')
 assert.equal(initialZone('Europe/Paris'),'America/Los_Angeles')
})
test('past, too soon, after expiry, and more than seven days fail closed',()=>{
 for(const when of ['2027-01-01T09:00','2027-01-01T10:03','2027-01-09T10:00','2027-01-07T10:00','2027-02-31T10:00'])assert.equal(callbackPreference('schedule',when,'America/Los_Angeles',now,exp),null,when)
})
test('spring gap and fall ambiguous time require another owner choice',()=>{
 assert.equal(callbackPreference('schedule','2027-03-14T02:30','America/Los_Angeles',Date.parse('2027-03-13T12:00:00Z')),null)
 assert.equal(callbackPreference('schedule','2027-11-07T01:30','America/Los_Angeles',Date.parse('2027-11-06T12:00:00Z')),null)
 assert.ok(callbackPreference('schedule','2027-03-14T03:30','America/Los_Angeles',Date.parse('2027-03-13T12:00:00Z')))
})
test('time preference is readable in both languages, not a confirmed appointment',()=>{
 assert.equal(validPreference(schedule),true)
 assert.match(preferenceLabel(schedule),/Jan 2, 2027.*2:00.*Pacific/)
 assert.match(preferenceLabel(schedule,true),/Pacific/)
 assert.equal(validPreference({...soon,preferred_at:'bad'}),false)
})
test('demo only records one explicit preference, permits rescheduling and cancellation, no reopen after withdrawal',()=>{
 const start=demoCallback(null,'read')
 assert.equal(demoCallback(start,'request',soon,false),null)
 const requested=demoCallback(start,'request',soon,true)
 assert.equal(requested.state,'requested')
 assert.equal(demoCallback(requested,'request',schedule,true),null)
 const revised=demoCallback(requested,'reschedule',schedule,true)
 assert.deepEqual(revised,{state:'requested',...schedule})
 const closed=demoCallback(revised,'withdraw')
 assert.deepEqual(closed,{state:'closed'})
 assert.equal(demoCallback(closed,'request',soon,true),null)
})
test('founder queue validates schedule and does not select late requests',()=>{
 const base={id:'a',lead:'a',state:'requested',language:'en',version:PILOT_CONSENT_VERSION,until:exp,...schedule}
 const rows=[{id:'a',decision:'saved'},{id:'b',decision:'saved'}]
 const summary=pilotSummary(rows,{used:0,requests:[base,{...base,id:'b',lead:'b',preferred_at:'bad'}]},now)
 assert.equal(summary.requests.length,1)
 assert.equal(canApprove(base,summary,true,false,now),true)
 assert.equal(canApprove(base,summary,true,false,Date.parse(schedule.preferred_at)+1),false)
})
test('SQL candidate rechecks founder/invitation gate, consent, time window and expiry, no transport',()=>{
 const sql=readFileSync(new URL('../scripts/marketing/prelaunch/sales-pilot.sql',import.meta.url),'utf8')
 for(const needle of ['emvi_control.owner_reply','agreed is not true',"p_at<t+interval '5 minutes'",'p_at>=expiry',"r.state<>'requested'",'p.preferred_at>t','not paused'])assert.ok(sql.includes(needle))
 assert.doesNotMatch(sql,/http_post|net\.http|send_sms|create_phone_call|insert into public\.jobs/i)
})
