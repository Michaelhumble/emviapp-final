import test from 'node:test';
import assert from 'node:assert/strict';
import { currentOpening, matchesOpening } from '../src/lib/jobs/visitor.ts';
const now = Date.parse('2026-12-30T12:00Z');
const job = { status: 'active', created_at: '2026-12-29', category: 'nails', location: 'San Jose', vietnamese_description: 'Cần thợ đắp bột' };
test('current job', () => assert.ok(currentOpening(job, now)));
test('exclude samples, closed and invalid dates', () => {
  for (const change of [{seed_tag:'demo'}, {status:'filled'}, {status:'closed'}, {expires_at:'invalid'}, {created_at:null}])
    assert.equal(currentOpening({...job, ...change}, now), false);
});
test('expiry is exclusive and overrides fallback', () => {
  assert.equal(currentOpening({...job, expires_at:new Date(now).toISOString()}, now), false);
  assert.ok(currentOpening({...job, created_at:'2026-10-01', expires_at:'2027-01-01'}, now));
});
test('thirty-day cutoff', () => assert.equal(currentOpening({...job, created_at:'2026-11-30T12:00Z'}, now), false));
test('cross-language search', () => assert.ok(matchesOpening(job,'SAN JOSE dap bot','nails')));
test('respect category and location', () => {
  assert.equal(matchesOpening(job,'San Jose','hair'),false);
  assert.equal(matchesOpening(job,'Oakland','all'),false);
});
import { hiringReturn, hiringLink } from '../src/lib/jobs/visitor.ts';
test('resume employer or applicant after auth', () => {
  for (const path of ['/post-job', '/jobs/84a753a1-52d1-4dc9-b7e8-cfe46d92203a']) {
    const url = new URL(hiringLink('/signup',path), 'https://emvi.app');
    assert.equal(hiringReturn(url.searchParams.get('redirect')), path);
  }
});
test('other destinations do not become hiring returns', () => {
  for (const path of [null, '/jobs', '/post-job?redirect=elsewhere', '//example.org', '/jobs/san-jose']) {
    assert.equal(hiringLink('/signin',path), '/signin');
  }
});
