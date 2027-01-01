import test from 'node:test';
import assert from 'node:assert/strict';
import { isPublicFeedEligible, freshnessFilter, preparePublicFeed, LEGACY_JOB_WINDOW_MS } from '../src/lib/jobs/publicJobFeed.ts';
import { handleRequest as poll } from '../supabase/functions/realtime-poll/index.ts';
import { handleRequest as sse } from '../supabase/functions/realtime-sse/index.ts';
import { readFileSync } from 'node:fs';
const now = Date.parse('2026-12-31T22:00:00Z');
const valid = {id:'a', status:'active', seed_tag:null, created_at:new Date(now-1000).toISOString(), expires_at:new Date(now+1000).toISOString(),title:'Example'};
test('future-expiry active listing is eligible, not necessarily verified', () => assert.equal(isPublicFeedEligible(valid,now),true));
test('exact expiry and earlier expiry are excluded', () => {
  for (const t of [now,now-1]) assert.equal(isPublicFeedEligible({...valid,expires_at:new Date(t).toISOString()},now),false);
});
test('draft, closed, filled, missing status not eligible', () => {
  for (const status of ['draft','closed','filled','expired',undefined]) assert.equal(isPublicFeedEligible({...valid,status},now),false);
});
test('seed-tagged records held even with future expiry', () => assert.equal(isPublicFeedEligible({...valid,seed_tag:'import_review'},now),false));
test('legacy null expiry has a bounded 30-day window', () => {
  assert.equal(isPublicFeedEligible({...valid,expires_at:null},now),true);
  assert.equal(isPublicFeedEligible({...valid,expires_at:null,created_at:new Date(now-LEGACY_JOB_WINDOW_MS).toISOString()},now),false);
});
test('invalid dates and future creation fail closed', () => {
  for (const row of [{...valid,expires_at:'bad'},{...valid,expires_at:''},{...valid,created_at:'bad'},{...valid,created_at:new Date(now+1).toISOString()}]) assert.equal(isPublicFeedEligible(row,now),false);
});
test('SQL freshness bounds match local cutoff', () => {
  assert.equal(freshnessFilter(now),`expires_at.gt.${new Date(now).toISOString()},and(expires_at.is.null,created_at.gt.${new Date(now-LEGACY_JOB_WINDOW_MS).toISOString()})`);
});
test('defensive filtering, dedupe and no raw private fields in mapped feed', () => {
  const row={...valid,image_url:'https://example.test/photo.png',vietnamese_title:'Thợ',contact_info:{phone:'private'},private_field:'secret'};
  const result=preparePublicFeed([row,row,{...row,id:'b',status:'draft'},null],now);
  assert.equal(result.length,1); assert.deepEqual(result[0].contact_info,{}); assert.equal('private_field' in result[0],false);
  assert.equal(result[0].imageUrl,row.image_url); assert.equal(result[0].vietnamese_title,'Thợ');
});
const url='https://example.test/realtime';
test('poll emits only fixed refresh hints, no IDs or payload', async () => {
  const res=poll(new Request(url+'?since=invalid&limit=-999')); assert.equal(res.status,200); const body=await res.json();
  assert.deepEqual(body.events.map(e=>e.table),['jobs','salon_sales']); assert.ok(body.events.every(e=>e.event==='REFRESH'&&!('payload' in e)&&!('id' in e)));
  assert.match(res.headers.get('cache-control'),/no-store/);
});
test('SSE emits only timer hints and terminates cleanly', async () => {
  const res=sse(new Request(url),5,25);
  const chunks=(await res.text()).split('\n\n').filter(Boolean).map(s=>JSON.parse(s.slice(6)));
  assert.equal(chunks[0].type,'connected');
  assert.ok(chunks.slice(1).length>=2); assert.ok(chunks.slice(1).every(e=>e.event==='REFRESH'&&!('payload' in e)&&!('id' in e)));
});
test('SSE cancels cleanly and refuses non-GET', async () => {
  const stream=sse(new Request(url),10,100).body.getReader(); await stream.read(); await stream.cancel();
  assert.equal(sse(new Request(url,{method:'POST'})).status,405); assert.equal(poll(new Request(url,{method:'POST'})).status,405);
  assert.equal(poll(new Request(url,{method:'OPTIONS'})).status,200);
});
test('public modules have no privileged database client or credentials', () => {
  for (const path of ['../supabase/functions/realtime-poll/index.ts','../supabase/functions/realtime-sse/index.ts']) {
    const source=readFileSync(new URL(path,import.meta.url),'utf8');
    assert.doesNotMatch(source,/SUPABASE_SERVICE_ROLE_KEY|createClient\s*\(|\.from\s*\(|\.channel\s*\(/);
  }
});
test('main feed refreshes only through the projected, bounded query', () => {
  const source=readFileSync(new URL('../src/hooks/useOptimizedJobsData.ts',import.meta.url),'utf8');
  assert.match(source,/select\(PUBLIC_JOB_COLUMNS\)/);
  assert.match(source,/\.is\('seed_tag', null\)/);
  assert.match(source,/\.or\(freshnessFilter\(now\)\)/);
  assert.match(source,/\.abortSignal\(controller\.signal\)/);
  assert.doesNotMatch(source,/\.channel\s*\(|payload\.new/);
});
test('primary jobs page hides unsupported social proof and payment claims', () => {
  const page=readFileSync(new URL('../src/pages/jobs/OptimizedJobsPageContent.tsx',import.meta.url),'utf8');
  const hero=readFileSync(new URL('../src/components/jobs/JobsHero.tsx',import.meta.url),'utf8');
  assert.doesNotMatch(page,/Recently filled|We hired our lead|LiveLeaderboards|InviteEarnBanner|UrgencyBoosters|Every opportunity on our platform is verified|Payment Successful/);
  assert.doesNotMatch(hero,/12,000\+|100K\+|4\.9★|verified salon/);
  assert.match(page,/jobs\.some\(job => job\.id === highlightJobId\)/);
});

test('jobs route does not showcase artist or salon inventory pending provenance review', () => {
  const source=readFileSync(new URL('../src/pages/jobs/OptimizedJobsPageContent.tsx',import.meta.url),'utf8');
  assert.doesNotMatch(source,/ArtistsForHireStrip|SalonsForSale|availableArtistsCount/);
  assert.match(source,/<JobCard/);
  assert.match(source,/href="\/salons"/);
  assert.match(source,/href="\/artists"/);
});
test('global footer removes unsupported statistics and preserves navigation and legal links', () => {
  const source=readFileSync(new URL('../src/components/layout/Footer.tsx',import.meta.url),'utf8');
  assert.doesNotMatch(source,/10K\+|100K\+|Average Rating|Happy Customers/);
  for(const path of ['/', '/jobs','/artists','/salons','/privacy','/terms','/sitemap.xml']) assert.ok(source.includes(path));
  assert.match(source,/PopularLinks/);
});
test('draft quarantine migration is restrictive, read-only and contains owner exception', () => {
  const source=readFileSync(new URL('../docs/launch-gates/hold_explicit_qa_marketplace_rows.draft.sql',import.meta.url),'utf8');
  assert.equal((source.match(/as restrictive for select to anon, authenticated/g)||[]).length,2);
  assert.equal((source.match(/auth.uid\(\) is not null and auth.uid\(\) = user_id/g)||[]).length,2);
  assert.equal((source.match(/seed_tag is null/g)||[]).length,2);
  assert.match(source,/is_private is false or auth.uid\(\) is not null/);
  assert.match(source,/expires_at > now\(\)/);
  assert.doesNotMatch(source,/^\s*(delete|update|truncate|drop)\s/im);
});

test('draft salon search RPC no longer bypasses RLS, respects visibility and bounds page size', () => {
  const source=readFileSync(new URL('../docs/launch-gates/search_salon_sales_optimized.draft.sql',import.meta.url),'utf8');
  assert.match(source,/security invoker/);
  assert.match(source,/set search_path = ''/);
  assert.match(source,/from public\.salon_sales/);
  assert.match(source,/s\.is_private is false or auth\.uid\(\) is not null/);
  assert.match(source,/s\.seed_tag is null/);
  assert.match(source,/s\.expires_at > now\(\)/);
  assert.match(source,/least\(greatest\(coalesce\(page_limit,20\),1\),50\)/);
});

test('job cards have a working detail and apply route, not a placeholder handler', () => {
  const source=readFileSync(new URL('../src/components/jobs/JobCard.tsx',import.meta.url),'utf8');
  assert.match(source,/navigate\(detailPath,/);
  assert.match(source,/navigate\(detailPath \+ "\?apply=1"/);
  assert.match(source,/disabled=\{isExpired\}/);
  assert.doesNotMatch(source,/Handle apply/);
});
test('detail route fetches exact public job and only opens apply for eligible listing', () => {
  const source=readFileSync(new URL('../src/pages/JobDetailPage.tsx',import.meta.url),'utf8');
  assert.match(source,/\.eq\('id', jobId\)/);
  assert.match(source,/\.abortSignal\(controller.signal\)/);
  assert.match(source,/isPublicFeedEligible\(data\)/);
  assert.match(source,/get\('apply'\) === '1'/);
  assert.match(source,/open=\{applyOpen && isActive\}/);
  assert.doesNotMatch(source,/useOptimizedJobsData\(/);
});

test('explicit QA markers are excluded without blocking names like Qatar', () => {
  assert.equal(isPublicFeedEligible({...valid,title:' QA-fixture'},now),false);
  assert.equal(isPublicFeedEligible({...valid,title:'Qatar Salon'},now),true);
});

test('public salon pages use the public field allowlist and current listing cards', () => {
  const columns=readFileSync(new URL('../src/lib/salons/publicSalonColumns.ts',import.meta.url),'utf8');
  for(const name of ['contact_phone','contact_email','monthly_revenue','address','payment_intent_id']) assert.ok(!columns.includes("'" + name + "'"));
  const page=readFileSync(new URL('../src/pages/salons/SalonsPageRedesigned.tsx',import.meta.url),'utf8');
  assert.match(page,/select\(PUBLIC_SALON_COLUMNS\)/);
  assert.match(page,/<SalonSaleCard/);
  assert.doesNotMatch(page,/import \{ realSalonListings|PremiumSalonHero|SuccessStories/);
  assert.match(page,/searchParams.get\('listing'\)/);
  const home=readFileSync(new URL('../src/components/home/SalonsForSale.tsx',import.meta.url),'utf8');
  assert.doesNotMatch(home,/Recently sold|onViewDetails=\{\(\) => \{\}\}/);
  assert.match(home,/PUBLIC_SALON_COLUMNS/);
});
test('artist directory uses actual records rather than inflated social proof', () => {
  const page=readFileSync(new URL('../src/pages/Artists.tsx',import.meta.url),'utf8');
  assert.match(page,/<ArtistForHireCard/);
  assert.doesNotMatch(page,/10K\+|4\.9\/5|require\(/);
  assert.match(page,/Verification is not universal/);
});

test('salon cards and modal do not misrepresent photos or fabricated engagement', () => {
  const card=readFileSync(new URL('../src/components/salons/SalonSaleCard.tsx',import.meta.url),'utf8');
  const modal=readFileSync(new URL('../src/components/salons/SalonDetailModal.tsx',import.meta.url),'utf8');
  const photo=readFileSync(new URL('../src/components/salons/ListingPhoto.tsx',import.meta.url),'utf8');
  assert.doesNotMatch(card,/Viewed 42 times|8 saves|3 scheduled visits|lovable-uploads/);
  assert.match(card,/<ListingPhoto/);assert.match(modal,/<ListingPhoto/);
  assert.match(photo,/Photo unavailable/);
  assert.doesNotMatch(modal,/console.log\('SalonDetailModal salon data/);
});
