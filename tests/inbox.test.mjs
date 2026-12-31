import test from 'node:test';
import assert from 'node:assert/strict';
import { confirmedReview, loadOwnedInbox, statusLabel } from '../src/lib/jobs/inbox.ts';
import { hiringReturn } from '../src/lib/jobs/visitor.ts';
const job = { id: 'A', user_id: 'owner', title: 'Nail tech' };
test('wrong user, missing job or switched job never reads applicant data', async () => {
  for (const data of [null, {...job, user_id:'other'}, {...job, id:'B'}]) {
    assert.equal(await loadOwnedInbox('owner','A',async()=>data,async()=>assert.fail()),null);
  }
});
test('empty result stays distinct from failed request', async () => {
  assert.deepEqual(await loadOwnedInbox('owner','A',async()=>job,async()=>[]),{title:job.title, applications:[]});
  await assert.rejects(loadOwnedInbox('owner','A',async()=>job,async()=>{throw Error('offline')}));
});
test('review requires matching job, application and saved status', () => {
  const row = {id:'C',job_id:'A',status:'reviewed'};
  assert.ok(confirmedReview(row,'A','C'));
  for (const data of [null,{...row,id:'D'},{...row,job_id:'B'},{...row,status:'submitted'}]) {
    assert.equal(confirmedReview(data,'A','C'),false);
  }
});
test('both languages distinguish submitted from reviewed', () => {
  for(const vi of [true,false]) assert.notEqual(statusLabel('submitted',vi),statusLabel('reviewed',vi));
});
test('sign-in returns only to exact application routes', () => {
  const path='/my-jobs/84a753a1-52d1-4dc9-b7e8-cfe46d92203a/applicants';
  for(const p of [path,'/my-jobs','/my-applications']) assert.equal(hiringReturn(p),p);
  for(const p of [path+'/more',path+'?redirect=/','/my-jobs/invalid/applicants','/my-applications-extra']) assert.equal(hiringReturn(p),'');
});
