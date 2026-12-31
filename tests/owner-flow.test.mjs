import test from 'node:test'
import assert from 'node:assert/strict'
import {validDetails,invitation,demoReply} from '../src/marketing/lab/owner-flow.mjs'
const d={city:'San José, CA',schedule:'part',pay:'',note:'Thợ nail',consent:true}
test('single link carries no lead data in request path',()=>{
 const link=new URL(invitation('https://example.org','a'.repeat(64)))
 assert.equal(link.pathname,'/owner.html');assert.equal(link.search,'')
 assert.throws(()=>invitation('https://example.org','broken'))
})
test('owner chooses schedule, no pay required',()=>{
 assert.ok(validDetails(d))
 for(const field of [{city:' '},{schedule:''},{schedule:'constructor'},{note:'www.example.org'},{note:'hi@test.test'},{pay:'(123) 456-7890'}])assert.equal(validDetails({...d,...field}),false)
})
test('demo includes decline and requires opt in',()=>{
 assert.equal(demoReply('confirm',{...d,consent:false}),null)
 assert.equal(demoReply('confirm',d).stage,'active')
 assert.equal(demoReply('decline').stage,'declined')
})
