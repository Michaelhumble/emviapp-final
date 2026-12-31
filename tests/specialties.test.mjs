import test from 'node:test';
import assert from 'node:assert/strict';
import { specialties, specialtyFor, paidBadge, artwork } from '../src/lib/jobs/specialties.ts';
import { prepareCover } from '../src/lib/jobs/coverPhoto.ts';

test('eight footer destinations match their free-post categories and have bilingual labels', () => {
  assert.deepEqual(specialties.map(s => s.slug), ['nails','hair','barber','tattoo','makeup','skincare','brows-lashes','massage']);
  for (const s of specialties) {
    assert.ok(s.vi && s.en);
    assert.equal(specialtyFor(s.category), s);
    assert.equal(specialtyFor(s.slug), s);
    assert.ok(artwork(s.category,'San Jose').includes('/public/' + s.bucket + '/'));
  }
});
test('specialty mapping handles common labels without treating every artist as makeup', () => {
  assert.equal(specialtyFor('Nail Artist').slug,'nails');
  assert.equal(specialtyFor('Cắt tóc nam').slug,'barber');
  assert.equal(specialtyFor('Brow Stylist').slug,'brows-lashes');
  assert.equal(specialtyFor('Make-up Artist').slug,'makeup');
  assert.equal(specialtyFor('Artist'),undefined);
});
test('upgraded labels require a recognized tier and payment', () => {
  for (const tier of ['diamond','premium','featured']) {
    assert.equal(paidBadge(tier,'paid').toLowerCase(),tier);
    for (const state of [undefined, 'pending','failed','refunded']) assert.equal(paidBadge(tier,state),null);
  }
  assert.equal(paidBadge('free','paid'),null);
});
test('unsupported and oversized files stop before decoding',async () => {
  await assert.rejects(prepareCover({type:'image/svg+xml',size:12}),/format/);
  await assert.rejects(prepareCover({type:'image/png',size:10485761}),/format/);
});
