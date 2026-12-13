import { test } from 'node:test';
import assert from 'node:assert/strict';
import { channelFitsMode, effectivePrice, isUsable, priceTier } from '../src/quality.ts';
import { sar } from '../src/money.ts';
import { HOURS_AGO, NOW, ctx, products, rec, stores } from './fixtures.ts';

const milk = products.almarai1L!;
const rice = products.rice5kg!;

test('D28/D37: fresh items age faster than long-life items', () => {
  assert.equal(priceTier(rec('lulu', milk.id, 6, { collectedAt: HOURS_AGO(2) }), milk, NOW), 'fresh');
  assert.equal(priceTier(rec('lulu', milk.id, 6, { collectedAt: HOURS_AGO(48) }), milk, NOW), 'aging');
  assert.equal(priceTier(rec('lulu', milk.id, 6, { collectedAt: HOURS_AGO(100) }), milk, NOW), 'too_old');
  assert.equal(priceTier(rec('lulu', rice.id, 40, { collectedAt: HOURS_AGO(100) }), rice, NOW), 'aging');
  assert.equal(priceTier(rec('lulu', rice.id, 40, { collectedAt: HOURS_AGO(200) }), rice, NOW), 'too_old');
});

test('D3: expired flyer offers are never used; valid ones are', () => {
  const expired = rec('othaim', rice.id, 35, { channel: 'flyer', validFrom: '2026-12-01T00:00:00Z', validTo: '2026-12-07T23:59:59Z' });
  const valid = rec('othaim', rice.id, 35, { channel: 'flyer', validFrom: '2026-12-10T00:00:00Z', validTo: '2026-12-16T23:59:59Z' });
  assert.equal(priceTier(expired, rice, NOW), 'too_old');
  assert.equal(priceTier(valid, rice, NOW), 'fresh');
});

test('D33: in-store recommendations only use prices valid on the shelf', () => {
  const onlineCarrefour = rec('carrefour', rice.id, 40);
  const onlineDanube = rec('danube', rice.id, 40);
  const flyerOthaim = rec('othaim', rice.id, 35, { channel: 'flyer' });
  assert.equal(channelFitsMode(onlineCarrefour, stores.carrefour!, 'in_store'), false);
  assert.equal(channelFitsMode(onlineCarrefour, stores.carrefour!, 'online'), true);
  // Danube states online prices = shelf prices.
  assert.equal(channelFitsMode(onlineDanube, stores.danube!, 'in_store'), true);
  // Flyers are in-store prices, never online ones; Othaim has no online store.
  assert.equal(channelFitsMode(flyerOthaim, stores.othaim!, 'in_store'), true);
  assert.equal(channelFitsMode(flyerOthaim, stores.othaim!, 'online'), false);
});

test('D45: low-confidence matches are not compared; D28: out of stock is excluded', () => {
  assert.equal(isUsable(rec('lulu', rice.id, 40, { match: 'low' }), rice, stores.lulu!, 'online', ctx()), false);
  assert.equal(isUsable(rec('lulu', rice.id, 40, { match: 'medium' }), rice, stores.lulu!, 'online', ctx()), true);
  assert.equal(isUsable(rec('lulu', rice.id, 40, { inStock: false }), rice, stores.lulu!, 'online', ctx()), false);
});

test('D27 rule 4: member-only prices count only for members', () => {
  const r = rec('carrefour', rice.id, 35, { priceIsMemberOnly: true, regularPrice: sar(42) });
  assert.equal(effectivePrice(r, ctx()), sar(42));
  assert.equal(effectivePrice(r, ctx({ memberStoreIds: ['carrefour'] })), sar(35));
  const noRegular = rec('carrefour', rice.id, 35, { priceIsMemberOnly: true });
  assert.equal(effectivePrice(noRegular, ctx()), null);
});
