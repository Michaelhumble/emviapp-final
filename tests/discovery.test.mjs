import test from 'node:test';
import assert from 'node:assert/strict';
import {weeklyFloor,filterDetails} from '../src/lib/jobs/discovery.ts';
test('explicit weekly pay only',()=>{
  for(const s of ['$1,200–$1,500/week','1200 mỗi tuần','1200/tuần','$1200 per week']) assert.equal(weeklyFloor(s),1200);
  for(const s of ['up to $2000/week','$25/hr','1000','1500–1000/week','50%','1,00/week',null]) assert.equal(weeklyFloor(s),null);
});
const row={location:'San José, CA 95112',metadata:{employment_type:'part-time'},compensation_details:'$800-1200/wk'};
test('city state and ZIP use location only',()=>{
 for(const s of ['San Jose','ca','95112','san jose ca'])assert.ok(filterDetails(row,s,'',''));
 for(const s of ['9511','San Francisco','A'])assert.equal(filterDetails(row,s,'',''),false);
});
test('combined filters use low end and structured schedule',()=>{
 assert.ok(filterDetails(row,'ca','part-time','800'));
 assert.equal(filterDetails(row,'ca','full-time','800'),false);
 assert.equal(filterDetails(row,'ca','part-time','1000'),false);
 assert.equal(filterDetails({},'','','800'),false);
 assert.ok(filterDetails({},'','',''));
});
