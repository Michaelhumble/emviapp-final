import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const read = p => readFileSync(new URL('../'+p, import.meta.url),'utf8');
test('public beta identifies the testing phase and links to feedback',()=>{
  const home=read('src/pages/LazyIndex.tsx');
  assert.match(home,/Public beta/); assert.match(home,/to="\/contact"/);
});
test('public beta holds new jobs for review and keeps card payment closed',()=>{
  assert.match(read('src/pages/PostJobFree.tsx'),/status: "pending"/);
  const pay=read('src/components/posting/salon/steps/SalonPaymentStep.tsx');
  assert.match(pay,/const publicBeta = true/); assert.match(pay,/!publicBeta && import.meta.env.VITE_SALON_CHECKOUT_ENABLED/);
  const app=read('src/App.tsx');
  assert.match(app,/path="\/checkout" element=\{<Navigate to="\/sell-salon"/);
  for(const route of ['post-job-billion','post-job-experimental']) assert.ok(app.includes('path="/'+route+'" element={<Navigate to="/post-job"'));
});
test('owner job-management query is explicit and avoids private-column grants',()=>{
  const manage=read('src/pages/ManageJobs.tsx'); assert.doesNotMatch(manage,/\.select\('\*'\)/);
  assert.match(manage,/\.eq\('user_id', user.id\)/); assert.match(manage,/Awaiting review/);
});
