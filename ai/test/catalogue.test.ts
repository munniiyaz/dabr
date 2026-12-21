import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildCatalogue, parseOffer, type RawListing } from '../src/catalogue.ts';

test('D27: offer texts become engine offers; percent-off texts are already in the price', () => {
  assert.deepEqual(parseOffer('Buy 2 Get 1 Free'), { type: 'multi_buy', buy: 3, pay: 2 });
  assert.deepEqual(parseOffer('اشتر ٢ واحصل على ١ مجاناً'), { type: 'multi_buy', buy: 3, pay: 2 });
  assert.deepEqual(parseOffer('2 for SAR 30.50'), { type: 'bundle_price', qty: 2, price: 3050 });
  assert.equal(parseOffer('25% OFF ends in 2H : 58M'), undefined);
});

const L = (id: string, storeId: string, rawName: string, price: number, extra: Partial<RawListing> = {}): RawListing => ({
  listingId: id, storeId, rawName, price, capturedAt: '2026-12-14T06:00:00Z', channel: 'online', inStock: true, ...extra,
});

test('D45: the same product in two stores becomes one product with two prices; D24: the kind range is measured from the data', () => {
  const c = buildCatalogue([
    L('a', 'danube', 'Almarai Full Fat Fresh Milk 2L', 1250),
    L('b', 'lulu', 'Almarai Fresh Milk Full Fat 2 Litres', 1190),
    L('c', 'lulu', 'Almarai Fresh Milk Full Fat 1L', 650),
  ]);
  const milk2 = c.products.find((p) => p.size === 2000);
  assert.ok(milk2);
  assert.equal(c.prices.filter((r) => r.productId === milk2.id).length, 2);
  const ref = c.kinds.find((k) => k.kind === 'milk.fresh.full_fat');
  assert.deepEqual([ref?.minSize, ref?.maxSize, ref?.commonSize], [1000, 2000, 2000]);
});

test('D27 rule 4: a member-only price is marked so the engine uses the regular price for non-members', () => {
  const c = buildCatalogue([L('a', 'carrefour', 'Nadec Fresh Milk Full Fat 1L', 485, { wasPrice: 570, memberOnly: true })]);
  assert.equal(c.prices[0]?.priceIsMemberOnly, true);
  assert.equal(c.prices[0]?.regularPrice, 570);
});
