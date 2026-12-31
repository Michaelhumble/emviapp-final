import test from 'node:test'
import assert from 'node:assert/strict'
import {lines,answer,draft} from '../src/marketing/lab/intake.mjs'
test('six prompts in each language, explicit AI introduction',()=>{
 assert.equal(lines.length,12)
 for(const i of [0,6])assert.match(lines[i],/AI/)
})
test('understands common Vietnamese and English shifts',()=>{
 for(const phrase of ['Dạ còn','Yes, still hiring','Còn'])assert.equal(answer(0,phrase).value,true)
 for(const [s,v] of [['part-time',1],['nguyên tuần',0],['Linh hoạt',2],['Full time or part time',2]])assert.equal(answer(2,s).value,v)
 assert.equal(answer(2,'not full time'),null)
 assert.equal(answer(0,'maybe'),null)
})
test('refusal and handoff win over interview answers',()=>{
 for(let i=0;i<5;i++){
   assert.equal(answer(i,'Đừng gọi nữa').end,'stop')
   assert.equal(answer(i,'Please stop.').end,'stop')
   assert.equal(answer(i,'gặp nhân viên').end,'human')
 }
 assert.equal(answer(0,'Tiệm đã đủ thợ').end,'filled')
 assert.equal(answer(0,'No longer hiring').end,'filled')
})
test('a reviewable draft requires all fields, optional pay, no links or phone numbers',()=>{
 assert.equal(draft([true],true),null)
 for(const v of ['https://example.com','555-555-5555','test@example.org'])assert.equal(answer(3,v),null)
 const a=['Yes','San Jose, CA','part time','Gel','skip'].map((s,i)=>answer(i,s).value)
 assert.equal(draft(a,true),'Cần thợ nail\nSan Jose, CA\nBán thời gian\nGel')
 assert.match(draft(a,false),/Part time/)
})
import {ownerFields} from '../src/marketing/lab/intake.mjs'
import {validDetails} from '../src/marketing/lab/owner-flow.mjs'
test('handoff fills fields only, never permission or activation',()=>{
 const form=ownerFields([true,'San Jose, CA',0,'Gel','$23/hour'])
 assert.ok(validDetails(form))
 assert.deepEqual(form,{city:'San Jose, CA',schedule:'full',note:'Gel',pay:'$23/hour'})
 assert.equal(ownerFields([false]),null)
 assert.equal(answer(4,'yes'),null)
})
