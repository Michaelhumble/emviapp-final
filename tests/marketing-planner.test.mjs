import test from 'node:test'
import assert from 'node:assert/strict'
import {week,portable,restore,cloud} from '../src/marketing/planner.mjs'
import {scenes,render} from '../src/marketing/reel.mjs'
import {ideas} from '../src/marketing/ideas.mjs'

const draft={...ideas[0],platform:'instagram',approved:'yesterday',checked:true,permission:true}
test('week spans new year and DST without repeating approved ideas',()=>{
  for(const day of ['2026-12-30','2027-03-12','2027-11-05']){
    const days=week(day,{o01:draft})
    const ids=days.flatMap(d=>d.items.map(i=>i.id))
    assert.equal(new Set(ids).size,14)
    assert.ok(!ids.includes('o01'))
    assert.equal(new Set(days.map(d=>d.day)).size,7)
  }
  assert.equal(week('2026-12-30',{})[6].day,'2027-01-05')
})
test('safe backup excludes customer data, imported approvals and extra fields',()=>{
  const data=portable({o01:draft,j123:{private:'phone'}})
  assert.equal(data.drafts.length,1)
  assert.equal(data.drafts[0].permission,undefined)
  data.drafts[0].approved=true
  const restored=restore(data,{})
  assert.equal(restored.records.o01.approved,undefined)
  assert.equal(restored.records.o01.vi,draft.vi)
  assert.equal(restore(data,{o01:draft}).skipped,1)
})
test('invalid backup never partially applies',()=>{
  const original={}
  for(const x of [{id:'__proto__'},{id:'o01'},{id:'o02',platform:'unsafe'},{id:'t02',en:''}]){
    assert.throws(()=>restore({format:'emvi-originals-1',drafts:[draft,{...draft,...x}]},original))
    assert.deepEqual(original,{})
  }
})
test('cloud rejects stale writes and missing schema',async()=>{
  const filters=[]
  const client={from(){return this},update(){return this},select(){return this},
    eq(k,v){filters.push([k,v]);return this},abortSignal(){return this},maybeSingle(){return {data:null}}}
  const signal=new AbortController().signal
  await assert.rejects(cloud(client,'uid',signal,portable({}),'old'),/changed/)
  assert.deepEqual(filters,[['owner_id','uid'],['revision','old']])
  client.maybeSingle=()=>({error:{code:'42P01'}})
  await assert.rejects(cloud(client,'uid',signal),/unavailable/)
})
test('all 60 original cuts retain every word and stay under one minute',()=>{
  for(const x of ideas) for(const lang of ['en','vi']){
    const parts=scenes(x,{...draft,...x},lang)
    assert.equal(parts.slice(0,-1).map(p=>p.text).join(' '),x[lang])
    assert.ok(parts.reduce((sum,p)=>sum+p.ms,0)<=60000)
  }
})
test('video blocks customer, unapproved and paused exports',async()=>{
  assert.throws(()=>scenes({id:'j123'},draft,'vi'))
  assert.throws(()=>scenes(ideas[0],{...draft,approved:false},'en'))
  await assert.rejects(render([],AbortSignal.abort()))
})
test('recording adapter draws frames, returns media and releases the stream',async()=>{
  let stopped=false
  const drawn=[]
  const ctx={fillRect(){},fillText(s){drawn.push(s)},beginPath(){},arc(){},fill(){},measureText(s){return {width:s.length*20}}}
  class Recorder {
    static isTypeSupported(t){return t==='video/webm'}
    constructor(stream,options){this.mimeType=options.mimeType}
    start(){this.state='recording'}
    stop(){this.state='inactive';this.ondataavailable({data:new Blob(['mock'])});this.onstop()}
  }
  globalThis.window={MediaRecorder:Recorder}
  globalThis.MediaRecorder=Recorder
  globalThis.document={createElement:()=>({getContext:()=>ctx,captureStream:()=>({getTracks:()=>[{stop(){stopped=true}}]})})}
  try{
    const blob=await render([{text:'Tìm thợ',ms:250}],new AbortController().signal)
    assert.equal(blob.type,'video/webm')
    assert.ok(drawn.includes('Tìm thợ'))
    assert.equal(stopped,true)
  }finally{
    delete globalThis.window
    delete globalThis.MediaRecorder
    delete globalThis.document
  }
})
