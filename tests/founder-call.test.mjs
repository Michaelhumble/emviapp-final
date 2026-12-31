import test from 'node:test'
import assert from 'node:assert/strict'
import {founderCall} from '../scripts/marketing/founder-call.mjs'
const env={VERCEL_ENV:'preview',VERCEL_GIT_COMMIT_REF:'codex/discovery-prelaunch-7c50167',
  EMVI_RETELL_KEY:'dummy',EMVI_RETELL_NUMBER:'+14085550100',EMVI_FOUNDER_TEST_NUMBER:'+14085550102',
  EMVI_RETELL_TEST_AGENT:'agent_test',EMVI_FOUNDER_CALL:'one-test'}
const req={method:'POST',headers:{authorization:'Bearer test'},body:{epoch:crypto.randomUUID(),action:'call',confirm:'one-ai-call-0102'}}
test('closed without preview and dedicated configuration',async()=>{
 let count=0
 for(const change of [{VERCEL_ENV:'production'},{VERCEL_GIT_COMMIT_REF:'main'},{EMVI_RETELL_KEY:''},{EMVI_FOUNDER_CALL:''},{EMVI_FOUNDER_TEST_NUMBER:''}]){
   const [code]=await founderCall(req,{...env,...change},()=>count++)
   assert.ok(code>=400)
 }
 assert.equal(count,0)
})
test('cannot substitute a lead or bypass last four confirmation',async()=>{
 for(const change of [{to_number:'+14085550123'},{confirm:null},{confirm:'one-ai-call-1234'}])
   assert.equal((await founderCall({...req,body:{...req.body,...change}},env,()=>assert.fail()))[0],400)
})
test('status masks destination and does not reserve',async()=>{
 const r=await founderCall({...req,body:{epoch:req.body.epoch,action:'check'}},env,async(url,init)=>{
   assert.equal(JSON.parse(init.body).reserve,false)
   return Response.json('ready')
 })
 assert.deepEqual(r,[200,'ready','0102'])
})
test('pause, unauthorized and reused requests cannot dial',async()=>{
 for(const s of ['locked','used','ready',null]){
  let count=0
  await founderCall(req,env,async()=>{count++;return Response.json(s)})
  assert.equal(count,1)
 }
})
test('two taps produce one bounded call to the founder',async()=>{
 let reserved=false,submitted=[]
 const send=async(url,init)=>{
   if(url.includes('supabase.co')){
     if(reserved)return Response.json('used')
     reserved=true;return Response.json(crypto.randomUUID())
   }
   submitted.push(JSON.parse(init.body))
   return Response.json({call_id:'test'})
 }
 const results=await Promise.all([founderCall(req,env,send),founderCall(req,env,send)])
 assert.deepEqual(results.map(x=>x[0]).sort(),[202,409])
 assert.equal(submitted.length,1)
 assert.equal(submitted[0].to_number,env.EMVI_FOUNDER_TEST_NUMBER)
 assert.equal(submitted[0].agent_override.agent.max_call_duration_ms,120000)
 assert.equal(submitted[0].agent_override.agent.data_storage_setting,'basic_attributes_only')
})
test('timeout has no retry or false success',async()=>{
 let count=0
 assert.equal((await founderCall(req,env,async()=>{if(++count===1)return Response.json(crypto.randomUUID());throw Error()}))[0],502)
 assert.equal(count,2)
})
