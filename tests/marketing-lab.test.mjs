import test from 'node:test'
import assert from 'node:assert/strict'
import {researchBrief} from '../src/marketing/research.mjs'
import {simulation} from '../src/marketing/lab/simulation.mjs'
import {control,authorizeCopy} from '../src/marketing/control.mjs'
import {promote,review,research} from '../src/marketing/engine.mjs'
const signal=new AbortController().signal
test('practice approvals stay local and cannot export, start a daily job, or survive a stop',async()=>{
  const client=simulation()
  const start=await control(client,'status')
  assert.ok(start.paused)
  const {epoch}=await control(client,'resume',{expected:start.epoch})
  const item={id:'o01'}
  const r={en:'Hello',vi:'Chào',checked:true,platform:'facebook'}
  const result=await authorizeCopy(client,epoch,item,r,signal,true)
  assert.match(result.receipt,/^simulation-/)
  await assert.rejects(authorizeCopy(client,epoch,item,result,signal))
  for(const capability of ['backup','daily','render','export'])
    await assert.rejects(control(client,'enable',{expected:epoch,capability}))
  assert.deepEqual((await control(simulation(),'status')).active,[])
  await control(client,'revoke',{creative_id:item.id})
  assert.deepEqual((await control(client,'status')).active,[])
  await authorizeCopy(client,epoch,item,r,signal,true)
  const stop=await control(client,'pause')
  assert.ok(stop.paused)
  assert.deepEqual(stop.active,[])
  await assert.rejects(control(client,'resume',{expected:epoch}))
})
test('only sample listings are available and consent is required',async()=>{
  const client=simulation()
  assert.throws(()=>client.from('marketing_originals'))
  const {data}=client.from('jobs').select().eq('status','active').is().order().limit().abortSignal(signal)
  assert.equal(research(data).local.length,2)
  const job=client.from('jobs').select().eq('id',data[0].id).abortSignal(signal).single().data
  const item=promote(job)
  const draft={...item,checked:true,version:job.updated_at}
  assert.throws(()=>review(item,draft,false,job))
  assert.ok(review(item,{...draft,permission:true},false,job).approved)
})

import {confirmedStop,founderClient} from '../src/marketing/lab/founder-client.mjs'
test('founder stop requires a second consistent database read',async()=>{
  const good={ok:true,paused:true,active:[],events:[],permissions:[],epoch:'new'}
  for(const next of [null,{...good,paused:false},{...good,active:['o01']},{...good,epoch:'other'},good]){
    const calls=[]
    const client=founderClient({rpc(name,args){
      calls.push(args.op)
      return {abortSignal:async()=>({data:args.op==='pause'?good:next})}
    }})
    if(next===good)assert.equal(await confirmedStop(client),good)
    else await assert.rejects(confirmedStop(client))
    assert.deepEqual(calls,['pause','status'])
    assert.throws(()=>client.rpc('marketing_worker',{}))
    assert.throws(()=>client.from('Signups'))
  }
})


test('both San Jose samples qualify as nail listings for storytelling',()=>{
  const {data}=simulation().from('jobs').select().abortSignal(signal)
  const briefs=researchBrief(data)
  assert.ok(briefs.every(b=>b.sample===2))
  assert.equal(briefs.find(b=>b.key==='weekend').count,1)
  assert.equal(briefs.find(b=>b.key==='parttime').count,1)
})
