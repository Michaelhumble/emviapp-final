import { describe, expect, it } from 'vitest';
import { selectHomepageJobs, HomepageJob } from './homepageInventory';
const now = Date.parse('2026-12-28T00:00:00Z');
const job: HomepageJob = { id: 'real', title: 'Stylist', status: 'active', seed_tag: null, created_at: '2026-12-03T00:00:00Z', expires_at: '2027-01-02T00:00:00Z' };
describe('public homepage jobs', () => {
  it('shows only active, unexpired, unseeded listings', () => {
    expect(selectHomepageJobs([job, { ...job, id: 'expired', expires_at: '2026-12-28T00:00:00Z' }, { ...job, id: 'inactive', status: 'expired' }, { ...job, id: 'sample', seed_tag: 'sample' }], now).map(j => j.id)).toEqual(['real']);
  });
  it('uses the existing 30-day freshness rule only without an expiry', () => {
    expect(selectHomepageJobs([{ ...job, expires_at: null }, { ...job, id: 'old', expires_at: null, created_at: '2026-11-28T00:00:00Z' }, { ...job, id: 'invalid', expires_at: 'invalid' }], now).map(j => j.id)).toEqual(['real']);
  });
  it('caps the newest eligible jobs at four', () => {
    const rows = Array.from({ length: 6 }, (_, i) => ({ ...job, id: String(i), created_at: `2026-12-${20+i}T00:00:00Z` }));
    expect(selectHomepageJobs(rows, now).map(j => j.id)).toEqual(['5', '4', '3', '2']);
  });
});
