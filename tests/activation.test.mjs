import test from 'node:test'
import assert from 'node:assert/strict'
import {hiringReturn,hiringLink} from '../src/lib/jobs/visitor.ts'
test('resume the owner inbox after login without accepting parameters or foreign redirects',()=>{
  assert.equal(hiringLink('/signin','/activate'),'/signin?redirect=%2Factivate')
  assert.equal(hiringReturn('/activate'),'/activate')
  for(const path of ['/activate?publish=true','//activate','/activate#token','/activate/../admin']) assert.equal(hiringReturn(path),'')
})
