import test from 'node:test'
import assert from 'node:assert/strict'
import {demoPhoneReply,phoneReviewLink,textPreview,validRole} from '../src/marketing/lab/phone-handoff.mjs'
import {validDetails} from '../src/marketing/lab/owner-flow.mjs'
import {readFileSync} from 'node:fs'
const token='a'.repeat(64),origin='https://preview.example.com'
test('prefills multiple hiring roles and keeps a corrected headcount',()=>{
 const d=demoPhoneReply('read',{},validDetails)
 assert.match(d.role,/2 full-time/)
 assert.match(d.role,/1 pedicure/)
 assert.equal(demoPhoneReply('confirm',{...d,role:'1 full-time nail technician; 1 pedicure technician',consent:true},validDetails).stage,'active')
 assert.equal(demoPhoneReply('confirm',{...d,consent:false},validDetails),null)
})
test('rejects contact data and markup in editable positions',()=>{
 for(const s of ['<script>','https://example.com','Call 408-555-1234','a@b.com',''])assert.equal(validRole(s),false)
})
test('the review link is an opaque fragment and the SMS is branded, bilingual and opt-out aware',()=>{
 const l=phoneReviewLink(origin,token)
 assert.equal(l,origin+'/owner.html#phone.'+token)
 for(const lang of ['vi','en']){
  const sms=textPreview(l,lang)
  assert.match(sms,/EmviApp/);assert.ok(sms.includes(l));assert.match(sms,/STOP/)
 }
 for(const l of ['http://example.com/owner.html#phone.'+token,origin+'/owner.html?phone=1#phone.'+token,origin+'/other#phone.'+token])
  assert.throws(()=>textPreview(l))
 assert.throws(()=>phoneReviewLink('http://example.com',token))
 assert.throws(()=>phoneReviewLink(origin,'bad-token'))
})
test('server candidate checks founder stop, epoch, review state, consent and token consumption',()=>{
 const s=readFileSync(new URL('../scripts/marketing/prelaunch/phone-handoff.sql',import.meta.url),'utf8')
 assert.match(s,/marketing_control\('status'\)/);assert.match(s,/not paused/);assert.match(s,/p\.epoch=a\.epoch/)
 assert.match(s,/state='reviewed'/);assert.match(s,/verified is not true/);assert.match(s,/details->'consent' is distinct from 'true'/)
 assert.match(s,/fingerprint=null,state='confirmed'/);assert.doesNotMatch(s,/http_post|net\.http|insert into public\.jobs/i)
})
