import { test } from 'node:test';
import assert from 'node:assert/strict';
import { deliveryFee, runBasket } from '../src/basket.ts';
import { sar } from '../src/money.ts';
import type { EngineInput, ItemRequest, PriceRecord, Store, UserContext } from '../src/types.ts';
import { allKinds, allProducts, ctx, rec, stores } from './fixtures.ts';

const milk: ItemRequest = { id: 'milk', label: 'milk', kind: 'milk.fresh.full_fat' };
const rice: ItemRequest = { id: 'rice', label: 'rice', kind: 'rice.basmati' };
const soap: ItemRequest = { id: 'soap', label: 'fairy', kind: 'dish_soap' };
const sugar: ItemRequest = { id: 'sugar', label: 'sugar', kind: 'sugar.white' };

function run(items: ItemRequest[], prices: PriceRecord[], context: Partial<UserContext> = {}, storeList: Store[] = Object.values(stores)): ReturnType<typeof runBasket> {
  const input: EngineInput = { items, prices, products: allProducts(), stores: storeList, kinds: allKinds(), context: ctx(context) };
  return runBasket(input);
}

test('D2: delivery fee, free-delivery threshold and subscriptions', () => {
  const c = stores.carrefour!;
  assert.equal(deliveryFee(c, 'online', sar(150), ctx()), sar(15));
  assert.equal(deliveryFee(c, 'online', sar(200), ctx()), 0);
  assert.equal(deliveryFee(c, 'online', sar(150), ctx({ freeDeliveryStoreIds: ['carrefour'] })), 0);
  assert.equal(deliveryFee(c, 'in_store', sar(150), ctx()), 0);
});

test('D25: ranked by value, shown with the real total', () => {
  // LuLu 10kg at SAR 75 (7.5/kg) vs Carrefour 5kg at SAR 45 (9/kg). In-store only to keep fees out.
  const r = run([rice], [
    rec('lulu', 'rice10kg', 75, { channel: 'in_store' }),
    rec('carrefour', 'rice5kg', 45, { channel: 'in_store' }),
  ], { modes: ['in_store'] });
  assert.equal(r.bestSingle?.key, 'lulu:in_store');
  assert.equal(r.bestSingle?.realTotal, sar(75)); // the real bill, bigger bag
  const carrefour = r.singleOptions.find((o) => o.key === 'carrefour:in_store');
  assert.equal(carrefour?.realTotal, sar(45));
  assert.ok((r.bestSingle?.valueTotal ?? 0) < (carrefour?.valueTotal ?? 0));
});

test('D25: near-ties on value (≤3%) go to the lower real total', () => {
  // 10kg SAR 79 (7.9/kg) vs 5kg SAR 40.5 (8.1/kg): 2.5% apart → the SAR 40.50 bill wins.
  const r = run([rice], [
    rec('lulu', 'rice10kg', 79, { channel: 'in_store' }),
    rec('carrefour', 'rice5kg', 40.5, { channel: 'in_store' }),
  ], { modes: ['in_store'] });
  assert.equal(r.bestSingle?.key, 'carrefour:in_store');
});

test('D28: a store missing an item is ranked fairly (missing item costed at its best price elsewhere)', () => {
  // Othaim: rice cheap, no milk. Danube: both, rice a little dearer.
  const r = run([milk, rice], [
    rec('othaim', 'rice5kg', 38, { channel: 'flyer', validFrom: '2026-12-10T00:00:00Z', validTo: '2026-12-16T00:00:00Z' }),
    rec('danube', 'rice5kg', 40),
    rec('danube', 'almarai1L', 6.5),
  ], { modes: ['in_store'] });
  const othaim = r.singleOptions.find((o) => o.key === 'othaim:in_store');
  assert.deepEqual(othaim?.missingItemIds, ['milk']);
  assert.equal(othaim?.realTotal, sar(38)); // what you'd pay there
  assert.equal(othaim?.valueTotal, sar(38) + sar(6.5)); // ranking includes milk bought elsewhere
  // "One store" means everything in one place: the complete store wins over the incomplete one.
  assert.equal(r.bestSingle?.key, 'danube:in_store');
  assert.equal(r.bestSingle?.missingItemIds.length, 0);
  // Othaim + Danube would only be SAR 2 better for one item at Othaim → a tiny split, not proposed.
  assert.equal(r.bestSplit, null);
  assert.equal(r.splitNote, 'tiny_split');
});

test('D28: an incomplete store never hides a real split', () => {
  const flyer = { channel: 'flyer' as const, validFrom: '2026-12-10T00:00:00Z', validTo: '2026-12-16T00:00:00Z' };
  const r = run([milk, rice, sugar], [
    rec('othaim', 'rice5kg', 30, flyer),
    rec('othaim', 'sugar2kg', 7, flyer),
    rec('danube', 'almarai1L', 6.5),
    rec('danube', 'rice5kg', 48),
    rec('danube', 'sugar2kg', 12),
  ], { modes: ['in_store'] });
  assert.equal(r.bestSingle?.key, 'danube:in_store');
  assert.ok(r.bestSplit);
  assert.equal(r.bestSplit.missingItemIds.length, 0);
  assert.equal(r.bestSplit.realTotal, sar(30) + sar(7) + sar(6.5));
});

test('D33: online-only prices never drive an in-store recommendation', () => {
  const r = run([rice], [rec('carrefour', 'rice5kg', 30)], { modes: ['in_store'] });
  assert.equal(r.bestSingle, null);
  assert.deepEqual(r.notFoundItemIds, ['rice']);
});

test('D36: items found nowhere and items found in only one store are reported', () => {
  const r = run([milk, rice], [rec('lulu', 'rice5kg', 40)], { modes: ['online'] });
  assert.deepEqual(r.notFoundItemIds, ['milk']);
  assert.deepEqual(r.singleStoreItemIds, ['rice']);
});

test('D10/D32: a worthwhile 2-store split is found, and channels can be mixed', () => {
  // Milk & soap cheap at Danube (online); rice and sugar much cheaper at Othaim (flyer, in-store).
  const flyer = { channel: 'flyer' as const, validFrom: '2026-12-10T00:00:00Z', validTo: '2026-12-16T00:00:00Z' };
  const r = run([milk, rice, soap, sugar], [
    rec('danube', 'almarai1L', 6),
    rec('danube', 'fairy750', 12),
    rec('danube', 'rice5kg', 60),
    rec('danube', 'sugar2kg', 14),
    rec('othaim', 'rice5kg', 35, flyer),
    rec('othaim', 'sugar2kg', 8, flyer),
  ], { modes: ['online', 'in_store'], freeDeliveryStoreIds: ['danube'] });
  assert.ok(r.bestSplit, 'expected a split');
  const keys = r.bestSplit.parts.map((p) => `${p.storeId}:${p.mode}`).sort();
  assert.ok(keys.includes('othaim:in_store'));
  assert.ok(keys.some((k) => k.startsWith('danube:')));
  assert.ok(r.bestSplit.valueTotal < (r.bestSingle?.valueTotal ?? Infinity));
});

test('D32: no tiny splits — one item for a small difference is not proposed', () => {
  const r = run([milk, rice, soap, sugar], [
    rec('danube', 'almarai1L', 6),
    rec('danube', 'fairy750', 12),
    rec('danube', 'rice5kg', 40),
    rec('danube', 'sugar2kg', 10),
    rec('lulu', 'sugar2kg', 7, { channel: 'in_store' }), // SAR 3 cheaper, one item
  ], { modes: ['in_store'] });
  assert.equal(r.bestSplit, null);
  assert.equal(r.splitNote, 'tiny_split');
});

test('D32: a 3-store split is mentioned only when the gap over the best 2-option is really large', () => {
  const base = [
    rec('danube', 'almarai1L', 6),
    rec('danube', 'rice5kg', 60),
    rec('danube', 'fairy750', 30),
    rec('lulu', 'rice5kg', 35),
    rec('carrefour', 'fairy750', 12),
  ];
  // LuLu's and Carrefour's online prices are not valid in-store [D33], so no third store can be suggested here.
  const onlineOnly = run([milk, rice, soap], base, { modes: ['in_store'] });
  assert.equal(onlineOnly.threeStoreMention, null);

  // Danube everything SAR 136; best pair SAR 91; three stores SAR 53 → SAR 38 better than the best pair.
  const inStore = run([milk, rice, soap], [
    rec('danube', 'almarai1L', 6),
    rec('danube', 'rice5kg', 80),
    rec('danube', 'fairy750', 50),
    rec('lulu', 'rice5kg', 35, { channel: 'in_store' }),
    rec('carrefour', 'fairy750', 12, { channel: 'in_store' }),
  ], { modes: ['in_store'] });
  assert.ok(inStore.threeStoreMention, 'expected a 3-store mention');
  assert.equal(inStore.threeStoreMention.parts.length, 3);

  const small = run([milk, rice, soap], [
    rec('danube', 'almarai1L', 6),
    rec('danube', 'rice5kg', 40),
    rec('danube', 'fairy750', 13),
    rec('lulu', 'rice5kg', 38, { channel: 'in_store' }),
    rec('carrefour', 'fairy750', 12, { channel: 'in_store' }),
  ], { modes: ['in_store'] });
  assert.equal(small.threeStoreMention, null);
});

test('D39: a fixed store is respected', () => {
  const r = run([rice], [rec('lulu', 'rice5kg', 30), rec('carrefour', 'rice5kg', 45)], { modes: ['online'], onlyStoreIds: ['carrefour'] });
  assert.equal(r.bestSingle?.key, 'carrefour:online');
  assert.equal(r.singleOptions.length, 1);
});

test('D28/D45: aging prices and medium-confidence matches are flagged as caveats', () => {
  const r = run([rice], [rec('lulu', 'rice5kg', 30, { collectedAt: '2026-12-09T10:00:00Z', match: 'medium' })], { modes: ['online'] });
  const types = r.bestSingle?.caveats.map((c) => c.type).sort();
  assert.deepEqual(types, ['aging_price', 'medium_match']);
});

test('D17: in-store options beyond ~15 minutes are flagged as far', () => {
  const r = run([rice], [rec('lulu', 'rice5kg', 30, { channel: 'in_store' })], { modes: ['in_store'], driveMinutes: { lulu: 28 } });
  assert.equal(r.bestSingle?.caveats[0]?.type, 'far_store');
});

test('D2: free-delivery threshold changes which store is best online', () => {
  const items = [rice];
  const r = run(items, [rec('carrefour', 'rice10kg', 76), rec('lulu', 'rice10kg', 78)], { modes: ['online'] });
  // Carrefour: 76 + 15 fee = 91. LuLu: 78 + 10 fee = 88 → LuLu.
  assert.equal(r.bestSingle?.key, 'lulu:online');
  const sub = run(items, [rec('carrefour', 'rice10kg', 76), rec('lulu', 'rice10kg', 78)], { modes: ['online'], freeDeliveryStoreIds: ['carrefour'] });
  assert.equal(sub.bestSingle?.key, 'carrefour:online');
});
