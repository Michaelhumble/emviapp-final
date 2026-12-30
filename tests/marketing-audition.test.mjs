import test from 'node:test'
import assert from 'node:assert/strict'
import {audition} from '../scripts/marketing/audition.mjs'
import {voices,greeting} from '../src/marketing/audition.mjs'
const env={VERCEL_ENV:'preview',OPENAI_API_KEY:'mock'}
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
      return {ok:true,json:async()=>({state:JSON.parse(arg.body).op==='reserve'?'locked':state})}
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
    return {ok:true,json:async()=>({state:stored.has(b.name)?'ready':b.op==='reserve'?'new':'empty',clip:stored.get(b.name)})}
  }
  for(const voice of voices)for(const action of ['listen','generate','generate','listen'])
    assert.equal((await audition({...req,body:{...req.body,voice,action,input:'override'}},env,send))[0],stored.has(voice)?200:404)
  assert.equal(calls,3)
})
