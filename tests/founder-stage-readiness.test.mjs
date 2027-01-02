import {test} from 'node:test';
import assert from 'node:assert/strict';
import {parseReadiness,checkedStageReadiness} from '../src/marketing/lab/stage-readiness.mjs';
const origin='https://zuzjpgmmszztlcstulgd.supabase.co';
const ready={mode:'private-staging',readOnly:true,schemaVersion:'0.7.0',founderGate:'ready',tenantCount:0,enabledTenantCount:0,membershipCount:0,providerCallsEnabled:false,paymentsEnabled:false,bookingConfirmationEnabled:false,publicationEnabled:false};
const gate={ok:true,paused:false,epoch:'epoch-1',permissions:['review']};
function fixture({url=origin,data=ready,error=null,gates=[gate,gate],throwOnRpc=false}={}){
  const calls=[];
  const db={supabaseUrl:url,rpc(name,args){calls.push([name,args]);if(throwOnRpc)throw Error('raw private error');return {async abortSignal(signal){assert(!signal.aborted);return {data,error}}}}};
  let step=0;
  const readStatus=async signal=>{assert(!signal.aborted);calls.push('status');return gates[step++]};
  return {db,readStatus,calls};
}
test('readiness requires existing gate before and after exact RPC; projection drops extra data',async()=>{const f=fixture({data:{...ready,secret:'private',tenantId:'private'}});const v=await checkedStageReadiness(f.db,'epoch-1',null,f.readStatus);assert.deepEqual(f.calls,['status',['sunshine_stage_readiness',{}],'status']);assert.equal(v.tenantCount,0);assert.equal(v.tenantId,undefined);assert.equal(v.secret,undefined);assert(Object.isFrozen(v))});
for(const url of ['https://wwhqbjrhbajpabfdwnip.supabase.co','https://zuzjpgmmszztlcstulgd.supabase.co.evil.test','http://zuzjpgmmszztlcstulgd.supabase.co','https://zuzjpgmmszztlcstulgd.supabase.co/other','https://zuzjpgmmszztlcstulgd.supabase.co/?x=1','https://name:secret@zuzjpgmmszztlcstulgd.supabase.co']){
 test('wrong DB target blocked before request: '+url,async()=>{const f=fixture({url});await assert.rejects(checkedStageReadiness(f.db,'epoch-1',null,f.readStatus));assert.deepEqual(f.calls,[])});
}
for(const g of [null,{...gate,paused:true},{...gate,epoch:'other'},{...gate,permissions:['research']},{...gate,ok:false}]){
 test('preflight rejects closed/changed/gate denied: '+JSON.stringify(g),async()=>{const f=fixture({gates:[g,gate]});await assert.rejects(checkedStageReadiness(f.db,'epoch-1',null,f.readStatus));assert.deepEqual(f.calls,['status'])});
 test('postflight discards result on gate change: '+JSON.stringify(g),async()=>{const f=fixture({gates:[gate,g]});await assert.rejects(checkedStageReadiness(f.db,'epoch-1',null,f.readStatus));assert.equal(f.calls.length,3)});
}
for(const k of ['providerCallsEnabled','paymentsEnabled','bookingConfirmationEnabled','publicationEnabled','readOnly']){
 test('unexpected capability rejected: '+k,()=>assert.throws(()=>parseReadiness({...ready,[k]:k==='readOnly'?false:true})));
}
test('malformed and inconsistent counters rejected',()=>{for(const d of [null,{}, {...ready,tenantCount:-1},{...ready,enabledTenantCount:1},{...ready,membershipCount:'2'},{...ready,schemaVersion:'other'},{...ready,mode:'live'},{...ready,founderGate:'paused'}])assert.throws(()=>parseReadiness(d))});
test('abort before access prevents any request',async()=>{const f=fixture();const c=new AbortController();c.abort();await assert.rejects(checkedStageReadiness(f.db,'epoch-1',c.signal,f.readStatus));assert.deepEqual(f.calls,[])});
test('abort during RPC prevents result and postflight',async()=>{const f=fixture();const c=new AbortController();f.db.rpc=()=>({async abortSignal(){c.abort();return {data:ready,error:null}}});await assert.rejects(checkedStageReadiness(f.db,'epoch-1',c.signal,f.readStatus));assert.deepEqual(f.calls,['status'])});
test('missing epoch or unsupported client denies before I/O',async()=>{const f=fixture();await assert.rejects(checkedStageReadiness(f.db,'',null,f.readStatus));assert.deepEqual(f.calls,[]);await assert.rejects(checkedStageReadiness(null,'epoch-1',null,f.readStatus))});
test('database error details and throws remain generic',async()=>{for(const f of [fixture({error:{message:'private internal'}}),fixture({throwOnRpc:true})])await assert.rejects(checkedStageReadiness(f.db,'epoch-1',null,f.readStatus),/Private staging unavailable or access denied/)});
