import test from 'node:test'
import assert from 'node:assert/strict'
import {audition} from '../scripts/marketing/audition.mjs'
import {voices,greeting} from '../src/marketing/audition.mjs'
const env={VERCEL_ENV:'preview',OPENAI_API_KEY:'shared',EMVI_VOICE_TEST_API_KEY:'mock'}
const req={method:'POST',headers:{authorization:'Bearer user',apikey:'anon'},body:{action:'generate',voice:'marin',epoch:crypto.randomUUID()}}
test('never generate in production, anonymously, or for arbitrary voices',async()=>{
  const blocked=()=>assert.fail('unexpected request')
  for(const [r,e] of [[req,{...env,VERCEL_ENV:'production'}],[{...req,headers:{}},env],[{...req,body:{...req.body,voice:'sol'}},env]])
    assert.ok((await audition(r,e,blocked))[0]>=400)
})
test('stops and unverified sessions block charges',async()=>{
  for(const state of ['locked','reserved','empty']){
    const send=async(url,arg)=>{
      assert.ok(url.startsWith('https://zuzjpgmmszztlcstulgd.supabase.co/'))
      return {ok:true,json:async()=>({state:JSON.parse(arg.body).op==='reserve_preview'?'locked':state})}
    }
    assert.ok((await audition(req,env,send))[0]>=400)
  }
})
test('only exact fixed copy, saved once for each voice, replays do not charge',async()=>{
  const stored=new Map()
  let calls=0
  const send=async(url,arg)=>{
    const b=JSON.parse(arg.body)
    if(url==='https://api.openai.com/v1/audio/speech'){
      calls++
      assert.equal(b.input,greeting)
      assert.equal(arg.headers.Authorization,'Bearer mock')
      return {ok:true,arrayBuffer:async()=>Buffer.from('ID3'+'x'.repeat(800))}
    }
    assert.equal(arg.headers.authorization,'Bearer user')
    if(b.op==='save')stored.set(b.name,b.audio)
    return {ok:true,json:async()=>({state:stored.has(b.name)?'ready':b.op==='reserve_preview'?'new':'empty',clip:stored.get(b.name)})}
  }
  for(const voice of voices)for(const action of ['listen','generate','generate','listen'])
    assert.equal((await audition({...req,body:{...req.body,voice,action,input:'override'}},env,send))[0],stored.has(voice)?200:404)
  assert.equal(calls,3)
})

test('shared key alone cannot reserve or generate, saved clips remain accessible',async()=>{
  const shared={VERCEL_ENV:'preview',OPENAI_API_KEY:'shared'}
  for(const state of ['empty','ready']){
    const result=await audition(req,shared,async(url,arg)=>{
      assert.equal(JSON.parse(arg.body).op,'read')
      return {ok:true,json:async()=>({state,clip:'saved'})}
    })
    assert.equal(result[0],state==='ready'?200:503)
  }
})
test('401 stops the batch without leaking details, retrying or saving',async()=>{
  const ops=[]
  const result=await audition(req,env,async(url,arg)=>{
    const op=JSON.parse(arg.body).op
    ops.push(op||'speech')
    if(!op)return {ok:false,status:401}
    return {ok:true,json:async()=>({state:op==='read'?'empty':'new'})}
  })
  assert.equal(result[0],503)
  assert.match(result[1],/401/)
  assert.deepEqual(ops,['read','reserve_preview','speech'])
})
test('429 distinguishes quota, traffic and spending caps without exposing provider data',async()=>{
  for(const [code,match] of [['credit_balance_exhausted',/credit balance/],['insufficient_quota',/API credits/],['rate_limit_exceeded',/Temporary/],['organization_spend_limit_exceeded',/Organization/],['secret',/Check API billing/]]){
    const ops=[]
    const [status,detail]=await audition(req,env,async(url,arg)=>{
      const op=JSON.parse(arg.body).op
      ops.push(op||'speech')
      if(!op)return {ok:false,status:429,json:async()=>({error:{code,message:'secret'}})}
      return {ok:true,json:async()=>({state:op==='read'?'empty':'new'})}
    })
    assert.equal(status,503)
    assert.match(detail,match)
    assert.doesNotMatch(detail,/secret/)
    assert.deepEqual(ops,['read','reserve_preview','speech'])
  }
})
