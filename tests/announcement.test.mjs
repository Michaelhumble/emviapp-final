import test from 'node:test';
import assert from 'node:assert/strict';
import {announcement,guidedCopy,parseWriting} from '../src/lib/jobs/announcement.ts';
const d={title:'Nail Tech',location:'San Jose',salonName:'Test Studio',compensationDetails:'$25/hour',employmentType:'part-time',contactEmail:'PRIVATE'};
test('draft preserves pay and schedule in both languages without contact fields',()=>{
 const copy=guidedCopy(d);
 for(const s of Object.values(copy)){
  for(const v of [d.title,d.location,d.salonName,d.compensationDetails])assert(s.includes(v));
  assert(!s.includes('PRIVATE'));
 }
 assert.match(copy.description,/Part-time/);assert.match(copy.vietnameseDescription,/Bán thời gian/);
});
test('announcement uses public fields and Vietnamese title only when selected',()=>{
 const job={...d,vietnamese_title:'Thợ móng',description:'PRIVATE',contact_info:{phone:'PRIVATE'},compensation_details:d.compensationDetails};
 for(const vi of [true,false]){
  const s=announcement(job,vi);
  assert(s.includes(vi?job.vietnamese_title:job.title));assert(!s.includes('PRIVATE'));assert(s.includes('$25/hour'));
 }
});
test('no fabricated pay or schedule when absent',()=>{
 const copy=guidedCopy({...d,compensationDetails:'',employmentType:''});
 assert.doesNotMatch(JSON.stringify(copy),/\$|Pay ·|Thu nhập|Part-time/);
});
test('invalid or partial model output never becomes a draft',()=>{
 for(const raw of ['nonsense','{}','{"description":"short"}'])assert.throws(()=>parseWriting(raw));
 const copy=guidedCopy(d);assert.deepEqual(parseWriting(JSON.stringify(copy)),copy);
});
