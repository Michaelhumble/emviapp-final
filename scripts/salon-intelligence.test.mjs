import test from 'node:test';
import assert from 'node:assert/strict';
import {calculate,EXAMPLE,EMPTY} from '../src/features/salon-intelligence/engine.mjs';
const run=(changes={})=>calculate({...EXAMPLE,...changes});
test('worked example: documented adjustments, scenario range, assets separate',()=>{
 const r=run(); assert.equal(r.sde,100000); assert.deepEqual(r.estimate,[100000,150000,250000]);
 assert.equal(r.assets.net,25000); assert.equal(r.whatIf.value,165000);
});
test('equipment never increases earnings scenario',()=>{
 assert.deepEqual(run({assetValue:'1000000'}).estimate,run().estimate);
});
test('quick mode requires explicitly entered SDE',()=>{
 assert.equal(run({mode:'quick',directSde:''}).errors.directSde,'required');
 assert.equal(run({mode:'quick',directSde:'80000'}).sde,80000);
});
test('no fabricated value for loss, zero or implausible earnings',()=>{
 for(const directSde of ['0','-100','400000']){
  const r=run({mode:'quick',directSde}); assert.equal(r.ok,true); assert.equal(r.estimate,null);
 }
});
test('no forced price floor or artificial ceiling',()=>{
 assert.deepEqual(run({mode:'quick',directSde:'1000'}).estimate,[1000,1500,2500]);
 assert.equal(run({mode:'quick',directSde:'3000000',revenue:'6000000'}).estimate[2],7500000);
});
test('blank fields never silently invent assumptions',()=>{
 const r=calculate(EMPTY); assert.equal(r.ok,false); assert.equal(r.errors.revenue,'required');
 assert.equal(r.errors.mid,'required'); assert.equal(run({interest:''}).errors.interest,'required');
});
test('validate order, negatives, non-numeric, nonfinite',()=>{
 assert.equal(run({low:'3'}).errors.high,'order');
 for(const v of ['-1','1e6','1,000','NaN','Infinity','', '0']) assert.equal(run({mid:v}).ok,false,v);
 assert.equal(run({ownerPay:'-5'}).ok,false);
 assert.equal(run({revenue:Infinity}).ok,false);
});
test('readiness answers never modify multiple and do not imply verification',()=>{
 const r=run({records:'no',lease:'no',team:'no',clients:'no',assets:'no'});
 assert.deepEqual(r.estimate,run().estimate); assert.ok(r.checks.every(x=>x.status==='no'));
});
test('suite facility requires separate occupancy/lease model',()=>{
 assert.equal(run({category:'suite'}).estimate,null);
});
test('asset value alone is not an asset-based appraisal',()=>{
 const r=run({assetValue:'5000',assetCosts:'10000'}); assert.equal(r.assets.net,-5000);
 assert.equal(run({assetValue:'',assetCosts:'100'}).errors.assetValue,'required');
});
test('replacement costs and non-operating income reduce SDE',()=>{
 assert.equal(run({subtract:'20000'}).sde,80000);
 assert.equal(run({profit:'-10000',ownerPay:'0',interest:'0',depreciation:'0',addbacks:'0'}).estimate,null);
});
test('what-if handles declines, zero and absent value',()=>{
 assert.equal(run({improvement:'-100'}).whatIf.value,0);
 assert.equal(run({improvement:'-101'}).ok,false);
 assert.equal(run({improvement:''}).whatIf,null);
});
