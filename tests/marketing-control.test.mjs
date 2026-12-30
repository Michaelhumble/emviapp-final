import test from 'node:test'
import assert from 'node:assert/strict'
import {mkdtempSync,readdirSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {authorizeCopy,control,proof,permissions} from '../src/marketing/control.mjs'
import {checkpoint} from '../scripts/marketing/worker.mjs'
import {build} from '../scripts/marketing/daily.mjs'

const epoch=crypto.randomUUID()
const item={id:'o01'}
const draft={checked:true,platform:'facebook',en:'Hello',vi:'Chào',permission:true,version:'v1'}
const signal=new AbortController().signal
const state={ok:true,epoch,paused:false,events:[],active:[],permissions:['review','export']}
const mock=fn=>({rpc(name,args){
  assert.equal(name,'marketing_control')
  return {abortSignal:async()=>({data:fn(args)})}
}})

test('no grant for social publication or paid calls',()=>{
  assert.deepEqual(Object.keys(permissions).sort(),['backup','daily','export','render','research','review','write'])
})
test('missing database, denied, stale and paused responses fail closed',async()=>{
  for(const status of [null,{}, {...state,ok:false},{...state,epoch:'old'},{...state,paused:true}])
    await assert.rejects(control(mock(()=>status),'check',{expected:epoch},signal))
  await assert.rejects(control(mock(()=>state),'check',{expected:epoch},AbortSignal.abort()))
})
test('approval binds copy, consent, listing version and platform and can be revoked',async()=>{
  let receipt,digest
  const client=mock(args=>{
    if(args.op==='approve'){
      digest=args.digest_hex
      receipt=crypto.randomUUID()
      return {...state,receipt}
    }
    if(args.op==='revoke'){receipt=null;return state}
    return {...state,ok:!!receipt&&args.approval_id===receipt&&args.digest_hex===digest}
  })
  const approved=await authorizeCopy(client,epoch,item,draft,signal,true)
  await authorizeCopy(client,epoch,item,approved,signal)
  for(const edit of [{en:'Edited'},{vi:'Khác'},{permission:false},{version:'v2'},{platform:'youtube'},{checked:false}]){
    await assert.rejects(authorizeCopy(client,epoch,item,{...approved,...edit},signal))
  }
  assert.notEqual(await proof({id:'o02'},draft),digest)
  await assert.rejects(authorizeCopy(client,'new',item,approved,signal))
  await control(client,'revoke',{creative_id:item.id},signal)
  await assert.rejects(authorizeCopy(client,epoch,item,approved,signal))
})
test('local approval flags alone never authorize an export',async()=>{
  await assert.rejects(authorizeCopy(mock(()=>state),epoch,item,{...draft,approved:true},signal))
  await assert.rejects(authorizeCopy(mock(()=>state),epoch,item,draft,signal,true))
})
test('worker rejects missing secrets, partial responses, denied leases and missing run IDs',async()=>{
  const env={EMVI_SUPABASE_URL:'https://abcdefghijklmnopqrst.supabase.co',EMVI_PUBLISHABLE_KEY:'test',EMVI_WORKER_TOKEN:crypto.randomUUID()}
  await assert.rejects(checkpoint('claim',{}))
  await assert.rejects(checkpoint('finish',env))
  for(const data of [null,{ok:false},{ok:true,day:'2026-12-30'}])
    await assert.rejects(checkpoint('claim',env,async()=>({ok:true,json:async()=>data})))
  const lease=crypto.randomUUID()
  const send=async(url,options)=>{
    assert.equal(url,'https://abcdefghijklmnopqrst.supabase.co/rest/v1/rpc/marketing_worker')
    assert.equal(options.redirect,'error')
    assert.equal(JSON.parse(options.body).worker_token,env.EMVI_WORKER_TOKEN)
    return {ok:true,json:async()=>({ok:true,day:'2026-12-30',lease})}
  }
  assert.equal((await checkpoint('claim',env,send)).lease,lease)
  let requests=0
  const forbidden=async()=>{requests++;throw Error('Network request attempted')}
  for(const target of ['',undefined,'http://abcdefghijklmnopqrst.supabase.co','https://example.com',
    env.EMVI_SUPABASE_URL+'.example.com',env.EMVI_SUPABASE_URL+'/other',env.EMVI_SUPABASE_URL+':8443',
    env.EMVI_SUPABASE_URL+'?x=1','https://user@abcdefghijklmnopqrst.supabase.co'])
    await assert.rejects(checkpoint('claim',{...env,EMVI_SUPABASE_URL:target},forbidden),/not configured|exact Supabase/)
  assert.equal(requests,0)
  await assert.rejects(checkpoint('checkpoint',{...env,EMVI_RUN_TOKEN:lease},async()=>({ok:false})))
})
test('stop after staging files removes the partial packet',async()=>{
  const root=mkdtempSync(join(tmpdir(),'emvi-stop-'))
  try{
    let calls=0
    await assert.rejects(build('2026-12-30',root,async()=>{if(++calls===2)throw Error('stopped')}),/stopped/)
    assert.deepEqual(readdirSync(root),[])
  }finally{rmSync(root,{recursive:true,force:true})}
})
