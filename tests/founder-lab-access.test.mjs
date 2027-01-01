import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {checkFounderLab} from '../src/sunshine-lab/founder-access.mjs'
const allow={ok:true,paused:false,epoch:'test-epoch'}
test('test desk requires successful active founder gate',async()=>{
  assert.equal(await checkFounderLab(async()=>allow,{}),'test-epoch')
  for(const value of [null,{}, {...allow,ok:false},{...allow,paused:true},{...allow,epoch:null}]){
    await assert.rejects(checkFounderLab(async()=>value,{}))
  }
  await assert.rejects(checkFounderLab(async()=>{throw Error('not founder')},{}))
})
test('remote pause, epoch change, or lost session prevents access until manual recheck',async()=>{
  assert.equal(await checkFounderLab(async()=>allow,{},'test-epoch'),'test-epoch')
  await assert.rejects(checkFounderLab(async()=>({...allow,epoch:'new'}),{},'test-epoch'))
  await assert.rejects(checkFounderLab(async()=>({...allow,paused:true}),{},'test-epoch'))
})
test('existing MFA and status check precede founder UI; no durable auth tokens',()=>{
  const source=readFileSync(new URL('../src/marketing/lab/founder.jsx',import.meta.url),'utf8')
  assert.match(source,/persistSession:false/)
  assert.match(source,/await founderLogin\(db\.auth,[\s\S]+?await control\(client,'status'\)[\s\S]+?setUid\(id\)/)
  assert.match(source,/if\(lock\.current\|\|!uid\)return/)
  assert.match(source,/if\(uid&&!setup\)return <FounderShell[\s\S]*?screen==='test'&&labEpoch&&<FounderLab\/>/)
  assert.match(source,/setLabEpoch\(null\);labCheck\.current\?\.abort\(\);[\s\S]*?report\('Waiting for stop confirmation/)
  assert.match(source,/await confirmedStop\(client\)/)
})
test('embedded synthetic desk has one mount root and does not access the network or auth',()=>{
  const source=readFileSync(new URL('../src/sunshine-lab/lab.mjs',import.meta.url),'utf8')
  assert.match(source,/export function mountFounderLab\(root\)/)
  assert.match(source,/root\.querySelector\(sel\)/)
  assert.doesNotMatch(source,/document\.querySelector|\bfetch\(|supabase|\.auth\./)
  assert.match(source,/disposed=true;root\.replaceChildren\(\)/)
})
