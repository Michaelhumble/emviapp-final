import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { plausibleOwnerName, plausibleBusinessPhone } from '../src/lib/marketplace/contactQuality.ts';
import { verifyStripeSignature } from '../supabase/functions/stripe-webhook/verifySignature.ts';
const read = path => readFileSync(new URL('../'+path,import.meta.url),'utf8');

test('owner contact checks accept ordinary US and international numbers and reject obvious fixture contacts',()=>{
  for(const name of ['Nguyễn Thị An','Maria Gomez','O’Connor','Lê']) assert.equal(plausibleOwnerName(name),true,name);
  for(const name of ['','QA fixture','Owner','Probe Salon','Test User','123','fake@example.test']) assert.equal(plausibleOwnerName(name),false,name);
  for(const phone of ['(408) 713-9428','+1 408 713 9428','+84 912 863 479','+44 20 7946 0218']) assert.equal(plausibleBusinessPhone(phone),true,phone);
  for(const phone of ['','555-555-5555','1234567890','0000000000','+1 1234567','408-555-0100','(111) 222-3333']) assert.equal(plausibleBusinessPhone(phone),false,phone);
});
test('all eight specialties remain reachable from the single shared footer and use reviewed job data',()=>{
  const footer=read('src/components/layout/Footer.tsx');
  assert.equal((footer.match(/<footer\b/g)||[]).length,1);
  assert.doesNotMatch(footer,/useLocation|open=\{!isMobile\}/);
  for(const slug of ['nails','hair','barber','massage','skincare','makeup','brows-lashes','tattoo']){
    assert.ok(footer.includes("'/"+slug+"'"));
    const page=read('src/pages/'+slug+'/index.tsx');
    assert.match(page,/ReviewedSpecialtyPage/);
    assert.doesNotMatch(page,/industryListings|useJobsData/);
  }
  assert.match(footer,/PopularLinks language/);
  assert.match(footer,/salon-worth/);assert.match(footer,/privacy/);assert.match(footer,/terms/);
  const category=read('src/components/marketplace/ReviewedSpecialtyPage.tsx');
  assert.match(category,/useOptimizedJobsData/);assert.match(category,/SalonInspiration only/);
});
test('hiring and eight-step salon wizard retain workflow with mandatory contact screening and validation',()=>{
  const job=read('src/pages/PostJobFree.tsx');
  assert.match(job,/plausibleOwnerName\(draft.contactName\)/);
  assert.match(job,/plausibleBusinessPhone\(draft.contactPhone\)/);
  assert.match(job,/submitted for review|review owner contact/);
  assert.doesNotMatch(job,/Your job is live/);
  const wizard=read('src/components/posting/salon/SalonListingWizard.tsx');
  assert.match(wizard,/totalSteps = 8/);
  assert.match(wizard,/await form.trigger\(fields/);
  assert.match(wizard,/eq\('user_id', user.id\)/);
  assert.match(read('src/components/posting/salon/SalonOwnerGuard.tsx'),/signin\?redirect=%2Fsell-salon/);
  const pay=read('src/components/posting/salon/steps/SalonPaymentStep.tsx');
  assert.match(pay,/await form.trigger\(\)/);
  assert.match(pay,/VITE_SALON_CHECKOUT_ENABLED === "true"/);
  assert.match(pay,/!checkoutEnabled/);
  assert.match(pay,/eq\('user_id', user.id\)/);
  const status=read('src/pages/salon-listing-success/index.tsx');
  assert.match(status,/eq\('stripe_session_id',sessionId\).eq\('user_id',user.id\)/);
  assert.doesNotMatch(status,/Payment Successful|select\('\*'\)|getAmountForTier/);
});
test('review SQL protects version-specific approvals and public salon projections',()=>{
  const sql=read('docs/launch-gates/marketplace-reviewed-listings.draft.sql');
  assert.match(sql,/revoke all on public.marketplace_listing_reviews from public, anon, authenticated/);
  assert.match(sql,/NEW.updated_at := clock_timestamp\(\)/);
  assert.match(sql,/r.reviewed_updated_at=s.updated_at/);
  assert.match(sql,/r.reviewed_updated_at=j.updated_at/);
  assert.match(sql,/s.is_private is false/);
  assert.match(sql,/s.id=\$2/);
  const projection=sql.split('select jsonb_build_object(')[1].split('from public.salon_sales')[0];
  assert.doesNotMatch(projection,/contact_phone|contact_email|contact_name|address|monthly_revenue|payment_intent/);
});
test('Stripe signature verification rejects empty secrets, malformed timestamps, altered bodies and expired events',async()=>{
  const now=Date.now(), ts=Math.floor(now/1000), secret='unit-test-only', body='{"type":"checkout.session.completed"}';
  const key=await crypto.subtle.importKey('raw',new TextEncoder().encode(secret),{name:'HMAC',hash:'SHA-256'},false,['sign']);
  const hash=Buffer.from(await crypto.subtle.sign('HMAC',key,new TextEncoder().encode(ts+'.'+body))).toString('hex');
  const sig='t='+ts+',v1='+hash;
  assert.equal(await verifyStripeSignature(body,sig,secret,now),true);
  assert.equal(await verifyStripeSignature(body,sig,'',now),false);
  assert.equal(await verifyStripeSignature(body+' ',sig,secret,now),false);
  assert.equal(await verifyStripeSignature(body,'t=not-a-number,v1='+hash,secret,now),false);
  assert.equal(await verifyStripeSignature(body,sig,secret,now+301000),false);
  assert.equal(await verifyStripeSignature(body,'t='+ts+',v1='+'0'.repeat(64)+',v1='+hash,secret,now),true);
  assert.match(read('supabase/functions/stripe-webhook/index.ts'),/session.payment_status !== 'paid'/);
});
test('footer city links use supported routes and listings cannot be invented by a city landing',()=>{
  const popular=read('src/components/layout/PopularLinks.tsx');
  for(const [,href] of popular.matchAll(/href: '(\/[^']+)'/g)) assert.match(href,/^\/(jobs\/[^/]+\/[a-z-]+|salons\?city=[a-z-]+)$/);
  const page=read('src/pages/jobs/CityRoleJobLanding.tsx');
  assert.match(page,/ReviewedSpecialtyPage/);
  assert.doesNotMatch(page,/topSalons|JobPosting|generateCityRoleContent/);
  assert.match(read('src/components/marketplace/ReviewedSpecialtyPage.tsx'),/job.location/);
  assert.match(read('src/pages/salons/SalonsPageRedesigned.tsx'),/cityFilter/);
  assert.match(read('src/pages/PostJobFree.tsx'),/attempted && missing.length > 0/);
});
