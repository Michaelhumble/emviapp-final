import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { parseCityStateSlug, cityFromLocation, locationMatchesCity, citySearchText, jobExpiry, isPublicFeedEligible, freshnessFilter, LEGACY_JOB_WINDOW_MS, specialty } from '../supabase/functions/_shared/localJobPolicy.ts';
import { fetchReviewedCurrentJobs, citySitemapPaths, sitemapXml } from '../supabase/functions/_shared/reviewedJobSitemap.ts';
import { buildPublicJobPosting } from '../src/lib/seo/jobPosting.ts';
const now = Date.parse('2027-01-01T00:00:00Z');
const id = '00000000-0000-4000-8000-000000000001';
const base = { id, title: 'Nail Technician', category: 'nails', location: 'San Jose, CA', status: 'active', created_at: '2026-12-20T00:00:00Z', updated_at: '2026-12-20T00:00:00Z', expires_at: null, seed_tag: null };

test('multiword cities, state and aliases', () => {
  assert.equal(parseCityStateSlug('chula-vista-ca').label, 'Chula Vista, CA');
  assert.equal(parseCityStateSlug('la-mesa-ca').label, 'La Mesa, CA');
  assert.equal(parseCityStateSlug('san-jose-ca').label, 'San Jose, CA');
  assert.equal(parseCityStateSlug('fort-worth-tx').slug, 'ft-worth-tx');
  assert.equal(parseCityStateSlug('fort-worth-tx').label, 'Fort Worth, TX');
  assert.equal(parseCityStateSlug('saint-louis-mo').slug, 'st-louis-mo');
  assert.equal(parseCityStateSlug('some-city-xx'), null);
  assert.equal(parseCityStateSlug('city'), null);
  assert.equal(parseCityStateSlug('x-tx'), null);
  assert.equal(citySearchText(parseCityStateSlug('san-jose-ca')), 'San%Jose');
});
test('location parsing does not confuse state, ZIP or neighboring municipality', () => {
  assert.equal(cityFromLocation('450 HWY 9, East, Unit E, Little River, SC 29566').label, 'Little River, SC');
  assert.equal(cityFromLocation('San Jose, CA 95112, USA').slug, 'san-jose-ca');
  assert.equal(cityFromLocation('St. Louis, MO').slug, 'st-louis-mo');
  assert.equal(cityFromLocation('95112'), null);
  assert.equal(locationMatchesCity('South San Jose, CA', parseCityStateSlug('san-jose-ca')), false);
  assert.equal(locationMatchesCity('San Jose, NM', parseCityStateSlug('san-jose-ca')), false);
  assert.equal(locationMatchesCity('San Jose, CA', parseCityStateSlug('san-jose-ca')), true);
  assert.equal(specialty('nail-technician'), 'nails');
});
test('freshness uses actual creation time or explicit expiration, never current time', () => {
  assert.equal(jobExpiry(base), Date.parse(base.created_at) + LEGACY_JOB_WINDOW_MS);
  assert.equal(isPublicFeedEligible(base, now), true);
  assert.equal(isPublicFeedEligible({ ...base, created_at: '2026-12-02T00:00:00Z' }, now), false);
  assert.equal(isPublicFeedEligible({ ...base, expires_at: '2027-01-01T00:00:00Z' }, now), false);
  assert.equal(isPublicFeedEligible({ ...base, expires_at: 'invalid' }, now), false);
  assert.equal(isPublicFeedEligible({ ...base, created_at: '2027-01-02T00:00:00Z' }, now), false);
  assert.equal(isPublicFeedEligible({ ...base, seed_tag: 'demo' }, now), false);
  assert.equal(isPublicFeedEligible({ ...base, status: 'closed' }, now), false);
  assert.equal(isPublicFeedEligible({ ...base, title: 'QA test' }, now), false);
  assert.match(freshnessFilter(now), /created_at.gt.2026-12-02/);
});
test('schema only emits complete, current and public facts', () => {
  assert.equal(buildPublicJobPosting(base, undefined, now), null);
  const job = { ...base, company: 'Example Salon', description: 'Nail services and client appointments.', compensation_details: 'Commission', employment_type: 'part time', contact_info: { phone: 'private' } };
  const data = buildPublicJobPosting(job, undefined, now);
  assert.equal(data.hiringOrganization.name, 'Example Salon');
  assert.equal(data.jobLocation.address.addressRegion, 'CA');
  assert.equal(data.validThrough, '2027-01-19T00:00:00.000Z');
  assert.equal(data.employmentType, 'PART_TIME');
  assert.equal(data.baseSalary, undefined);
  assert.ok(!JSON.stringify(data).includes('private'));
  assert.equal(buildPublicJobPosting({...job, expires_at:'2026-12-31T00:00:00Z'}, undefined, now), null);
  assert.equal(buildPublicJobPosting({...job, company:'Beauty Salon'}, undefined, now), null);
  assert.equal(buildPublicJobPosting({...job, location:'unknown'}, undefined, now), null);
  assert.equal(buildPublicJobPosting({...job, compensation_details:'$35/hr'}, undefined, now).baseSalary.value.unitText, 'HOUR');
  assert.equal(buildPublicJobPosting({...job, compensation_details:'60/40 commission'}, undefined, now).baseSalary, undefined);
  assert.equal(buildPublicJobPosting({...job, employment_type:undefined}, undefined, now).employmentType, undefined);
});
function fakeClient(rows, reviews, error = null) {
  return {
    from(table) {
      assert.equal(table, 'jobs');
      const chain = { select(columns) { assert.ok(!columns.includes('contact_info')); return chain; },
        eq(){return chain;}, is(){return chain;}, lte(){return chain;}, or(){return chain;}, order(){return chain;},
        async range(start,end){return {data: rows.slice(start,end+1),error:null};} };
      return chain;
    },
    async rpc(name, args) { assert.equal(name,'marketplace_reviewed_job_versions'); assert.ok(args.listing_ids.length<=100); return {data:reviews,error}; }
  };
}
test('sitemap includes only matching reviewed version, excludes changed, stale, seeded and fake records', async () => {
  const changed = {...base,id:'00000000-0000-4000-8000-000000000002',updated_at:'2026-12-21T00:00:00Z'};
  const stale = {...base,id:'00000000-0000-4000-8000-000000000003',created_at:'2026-10-20T00:00:00Z'};
  const seed = {...base,id:'00000000-0000-4000-8000-000000000004',seed_tag:'fake'};
  const items = await fetchReviewedCurrentJobs(fakeClient([base,changed,stale,seed],[
    {id,updated_at:'2026-12-20T00:00:00+00:00'},
    {id:changed.id,updated_at:base.updated_at}, {id:stale.id,updated_at:base.updated_at}, {id:seed.id,updated_at:base.updated_at}
  ]),now);
  assert.deepEqual(items.map(r=>r.id), [id]);
  assert.deepEqual(citySitemapPaths(items), ['/jobs/nails/san-jose-ca','/jobs/san-jose-ca']);
  assert.deepEqual(citySitemapPaths(items,true), ['/jobs/nails/san-jose-ca']);
  assert.ok(!sitemapXml(citySitemapPaths(items)).includes('houston'));
  assert.deepEqual(await fetchReviewedCurrentJobs(fakeClient([base], [], {code:'PGRST202'}),now),[]);
  await assert.rejects(fetchReviewedCurrentJobs(fakeClient([base], [], {code:'42501'}),now));
});
test('static location sitemap keeps artist URLs but no blind job city submissions', () => {
  const xml = fs.readFileSync(new URL('../public/locations-sitemap.xml',import.meta.url),'utf8');
  assert.match(xml, /<loc>https:\/\/www.emvi.app\/artists\//);
  assert.doesNotMatch(xml, /<loc>https:\/\/www.emvi.app\/jobs\//);
});
