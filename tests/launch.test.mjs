import test from 'node:test';
import assert from 'node:assert/strict';
import { accountMode, barHidden, launch } from '../src/components/launch/visibility.ts';

test('owner aliases receive hiring actions', () => {
  for (const name of ['salon','owner','salon_owner']) assert.equal(accountMode(name),'salon');
});
test('artists and freelancers receive application actions', () => {
  for (const name of ['artist','freelancer','nail technician/artist']) assert.equal(accountMode(name),'artist');
});
test('customer and unknown roles stay separate', () => {
  assert.equal(accountMode('customer'),'customer');
  for (const name of [null,'admin','supplier','other']) assert.equal(accountMode(name),null);
});
test('demo sections stay paused', () => {
  assert.ok(launch.pauseBookings && launch.pauseDirectory && launch.pauseCommunity);
});
test('down hides, up reveals, jitter preserves', () => {
  assert.equal(barHidden(75,105,1700,700,false),true);
  assert.equal(barHidden(105,100,1700,700,true),true);
  assert.equal(barHidden(105,80,1700,700,true),false);
});
test('top, short pages and end keep controls reachable', () => {
  for (const y of [0,-12,999,1010]) assert.equal(barHidden(110,y,1700,700,true),false);
  assert.equal(barHidden(0,70,720,700,true),false);
});

import { mobileShortcut, accountTabActive } from '../src/components/launch/visibility.ts';
test('role shortcuts use existing destinations only', () => {
  for (const role of ['salon', 'owner', 'salon_owner']) assert.equal(mobileShortcut(role).path, '/my-jobs');
  for (const role of ['artist', 'freelancer','nail technician/artist']) assert.equal(mobileShortcut(role).path, '/my-applications');
  assert.equal(mobileShortcut('customer').path, '/my-bookings');
  for (const role of [null, undefined, 'admin', 'other']) assert.equal(mobileShortcut(role), null);
});
test('account tab follows private profile screens and avoids false matches', () => {
  for (const path of ['/dashboard/salon','/dashboard','/profile/edit','/settings']) assert.ok(accountTabActive(path));
  for (const path of ['/dashboard-old','/profile/editing','/my-jobs','/jobs']) assert.equal(accountTabActive(path),false);
});
