import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { hasReviewedJobContact, hasReviewedSalonContact, specialty } from '../src/lib/marketplace/reviewedListings.ts';
import { preparePublicFeed } from '../src/lib/jobs/publicJobFeed.ts';

const read = path => readFileSync(new URL('../'+path,import.meta.url),'utf8');
test('review is version-specific, expiration takes precedence, no contact fields are needed', () => {
  const row = {id:'cabaa650-d540-408e-bd07-f85496c1dd70', title:'Estatician', updated_at:'2026-12-03T21:16:54.377359+00:00', created_at:'2026-12-03T21:16:54Z', expires_at:'2027-01-02T21:16:54Z', status:'active'};
  assert.ok(hasReviewedJobContact(row));
  assert.equal(hasReviewedJobContact({...row, updated_at:'2026-12-03T21:16:54.377360Z'}), false);
  assert.equal(hasReviewedJobContact({...row, id:'fixture'}), false);
  assert.equal(preparePublicFeed([row],Date.parse('2026-12-31'))[0].title,'Esthetician');
  assert.deepEqual(preparePublicFeed([row],Date.parse(row.expires_at)),[]);
  assert.equal(specialty('Hair Stylist'),'hair');
  assert.equal(specialty('Esthetician'),'skincare');
});
test('placeholder sales and unscreened rows never enter the preview', () => {
  for (const salon_name of ['Probe Salon 1790883162060','Unnamed Salon','Sample salon','Studio']) {
    assert.equal(hasReviewedSalonContact({id:'unreviewed', status:'active', salon_name, city:'Austin',state:'TX',is_private:false,asking_price:100000}),false);
  }
  for (const path of ['pages/salons/SalonsPageRedesigned.tsx','components/home/SalonsForSale.tsx','utils/salonSales.ts'])
    assert.match(read('src/'+path),/filter\(hasReviewedSalonContact\)/);
  for (const path of ['pages/JobDetailPage.tsx','components/home/HomepageOpportunities.tsx','hooks/useOptimizedJobsData.ts'])
    assert.match(read('src/'+path),/hasReviewedJobContact/);
});
test('gallery has eight collections of distinct files and no mock destinations', () => {
  const gallery = read('src/components/marketplace/SalonInspiration.tsx');
  assert.doesNotMatch(gallery,/cardDestinations|asking_price|contact_phone|realSalonListings/);
  assert.match(gallery,/inspiration only/);
  const files = [...read('src/utils/beautyExchangeImages.ts').split('export const cardDestinations')[0].matchAll(/"(\/lovable-uploads\/[^"]+)"/g)].map(m=>m[1]);
  assert.equal(new Set(files).size,40);
  assert.equal((gallery.match(/Images\],/g)||[]).length,8);
  for (const path of files) assert.ok(existsSync(new URL('../public'+path,import.meta.url)),path);
  const cover = read('src/components/marketplace/JobCover.tsx');
  assert.match(cover,/Illustrative photo/);
  for (const [,path] of cover.matchAll(/'(\/lovable-uploads\/[^']+)'/g)) {
    assert.ok(existsSync(new URL('../public'+path,import.meta.url)),path);
    assert.ok(!files.includes(path) && !read('src/components/home/hero/heroData.ts').includes(path));
  }
});
