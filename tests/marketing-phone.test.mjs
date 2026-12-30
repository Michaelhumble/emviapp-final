import test from 'node:test'
import assert from 'node:assert/strict'
import {practicePhone,sampleId,displaySample} from '../src/marketing/lab/phone.mjs'
test('only two fictional numbers are accepted',()=>{
  for(const value of ['','4085550103','+84 4085550101','a4085550101','1111111111'])
    assert.equal(sampleId(value),null)
  assert.equal(sampleId('+1 (408) 555-0101'),'4085550101')
})
test('first use creates a practice account and subsequent visits sign in',()=>{
  const demo=practicePhone()
  const first=demo.request('4085550101')
  assert.match(first,/^\d{6}$/)
  assert.equal(demo.verify(first),'created')
  assert.equal(demo.verify(first),'expired')
  assert.equal(demo.verify(demo.request('4085550101')),'returning')
  assert.equal(demo.verify(demo.request('4085550102')),'returning')
})
test('expired, cancelled and exhausted codes are rejected',()=>{
  let time=0
  const demo=practicePhone(()=>time)
  const request=()=>demo.request('4085550101')
  let code=request();time=120000
  assert.equal(demo.verify(code),'expired')
  code=request();demo.cancel()
  assert.equal(demo.verify(code),'expired')
  code=request()
  for(const expected of ['wrong','wrong','expired'])assert.equal(demo.verify('000000'),expected)
  assert.equal(demo.verify(code),'expired')
})

import {founderLogin} from '../src/marketing/lab/founder-client.mjs'
test('founder needs a password, verified factor and second-level session',async()=>{
  let credential,level='aal1',verified=false
  const auth={
    signInWithPassword:async args=>{credential=args;return {data:{user:{id:'mock'}}}},
    mfa:{
      listFactors:async()=>({data:{totp:[{id:'authenticator',status:verified?'verified':'unverified'}]}}),
      challenge:async()=>({data:{id:'challenge'}}),
      verify:async({code})=>code==='123456'?{data:{access_token:'mock'}}:{error:true},
      getAuthenticatorAssuranceLevel:async()=>({data:{currentLevel:level}})
    }
  }
  const login=()=>founderLogin(auth,'(408) 555-0101','test','123456')
  await assert.rejects(login(),/Enrolled/)
  assert.equal(credential.phone,'+14085550101')
  verified=true
  await assert.rejects(login(),/Authenticator/)
  level='aal2'
  await assert.rejects(founderLogin(auth,'test@example.com','test','000000'),/Verification/)
  assert.equal(credential.email,'test@example.com')
  assert.equal(await login(),'mock')
})

test('US practice accepts ten digits or a pasted prefix and shows the local format',()=>{
  for(const input of ['4085550101','408.555.0101','(408) 555-0101','1-408-555-0101','+1 (408) 555-0101']){
    assert.equal(displaySample(input),'(408) 555-0101')
    assert.ok(practicePhone().request(input))
  }
  assert.equal(displaySample('+4085550101'),'')
})
