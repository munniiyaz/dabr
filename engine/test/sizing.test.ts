import { test } from 'node:test';
import assert from 'node:assert/strict';
import { chooseForStore } from '../src/sizing.ts';
import { sar } from '../src/money.ts';
import type { ItemRequest } from '../src/types.ts';
import { allProducts, ctx, kinds, rec, stores } from './fixtures.ts';

const milkItem: ItemRequest = { id: 'milk', label: 'milk', kind: 'milk.fresh.full_fat' };
const riceItem: ItemRequest = { id: 'rice', label: 'rice', kind: 'rice.basmati' };
const soapItem: ItemRequest = { id: 'soap', label: 'fairy', kind: 'dish_soap', brand: 'Fairy' };

function choose(item: ItemRequest, kindKey: keyof typeof kinds, prices: ReturnType<typeof rec>[], extra = {}) {
  return chooseForStore(item, kinds[kindKey]!, stores.lulu!, 'online', allProducts(), prices, ctx(extra));
}

test('D24: fresh milk with no size → the common pack (1L), even when 2L is better value', () => {
  const { choice, tip } = choose(milkItem, 'milk', [rec('lulu', 'almarai1L', 6), rec('lulu', 'almarai2L', 10)]);
  assert.equal(choice?.productId, 'almarai1L');
  assert.equal(choice?.cost, sar(6));
  // 2L is SAR 5/L vs 6/L → 16.7% better per liter → a value tip, not the default.
  assert.equal(tip?.productId, 'almarai2L');
  assert.ok((tip?.unitSaving ?? 0) >= 0.15);
});

test('D24: no fresh size tip when the per-unit gap is small', () => {
  const { tip } = choose(milkItem, 'milk', [rec('lulu', 'almarai1L', 6), rec('lulu', 'almarai2L', 11.5)]);
  assert.equal(tip, null);
});

test('D24: long-life rice → best value per kg within the household range', () => {
  const { choice } = choose(riceItem, 'rice', [rec('lulu', 'rice5kg', 40), rec('lulu', 'rice10kg', 70), rec('lulu', 'rice2kg', 18)]);
  assert.equal(choice?.productId, 'rice10kg'); // 7/kg beats 8/kg and 9/kg
  assert.equal(choice?.cost, sar(70));
});

test('D24: no step-up past ~2× the common pack price', () => {
  // Common pack SAR 45 → cap SAR 90: a 10kg at SAR 82 (8.2/kg vs 9/kg) is allowed.
  const allowed = choose(riceItem, 'rice', [rec('lulu', 'rice5kg', 45), rec('lulu', 'rice10kg', 82)]);
  assert.equal(allowed.choice?.productId, 'rice10kg');
  // Common pack SAR 40.50 → cap SAR 81: a 10kg at SAR 81.50 is over the cap.
  const capped = choose(riceItem, 'rice', [rec('lulu', 'rice5kg', 40.5), rec('lulu', 'rice10kg', 81.5)]);
  assert.equal(capped.choice?.productId, 'rice5kg');
});

test('D24: bigger is not assumed better — an offer can make the smaller pack the best value', () => {
  const { choice } = choose(riceItem, 'rice', [rec('lulu', 'rice5kg', 40), rec('lulu', 'rice2kg', 14)]);
  assert.equal(choice?.productId, 'rice2kg'); // 7/kg on offer vs 8/kg
});

test('D24: "big" means the largest normal size; sizes outside the household range are ignored', () => {
  const prices = [rec('lulu', 'rice5kg', 40), rec('lulu', 'rice10kg', 85), rec('lulu', 'rice25kg', 150)];
  const big = choose({ ...riceItem, sizeWord: 'big' }, 'rice', prices);
  assert.equal(big.choice?.productId, 'rice10kg'); // 25kg is catering size, outside the range
  const normal = choose(riceItem, 'rice', prices);
  assert.notEqual(normal.choice?.productId, 'rice25kg');
});

test('D27 rule 1: a fresh item is priced at its single price, not the multi-buy deal price', () => {
  const { choice } = choose(milkItem, 'milk', [rec('lulu', 'almarai1L', 6, { offer: { type: 'multi_buy', buy: 3, pay: 2 } })]);
  assert.equal(choice?.packs, 1);
  assert.equal(choice?.cost, sar(6));
  assert.equal(choice?.offerUsed, undefined);
});

test('D27 rule 2: long-life multi-buy can be the default when it stays a household amount', () => {
  const { choice } = choose(soapItem, 'soap', [rec('lulu', 'fairy750', 12, { offer: { type: 'multi_buy', buy: 3, pay: 2 } })]);
  assert.equal(choice?.packs, 3);
  assert.equal(choice?.cost, sar(24)); // what the user actually pays for 3
  assert.equal(choice?.offerUsed?.type, 'multi_buy');
});

test('D27 rule 4: member-only multi-buys are ignored for non-members', () => {
  const prices = [rec('lulu', 'fairy750', 12, { offer: { type: 'multi_buy', buy: 3, pay: 2, memberOnly: true } })];
  assert.equal(choose(soapItem, 'soap', prices).choice?.packs, 1);
  assert.equal(choose(soapItem, 'soap', prices, { memberStoreIds: ['lulu'] }).choice?.packs, 3);
});

test('D7: a named brand is respected — never swapped for a cheaper brand in the result', () => {
  const prices = [rec('lulu', 'almarai1L', 6.5), rec('lulu', 'nadec1L', 5)];
  assert.equal(choose({ ...milkItem, brand: 'Almarai' }, 'milk', prices).choice?.productId, 'almarai1L');
  assert.equal(choose(milkItem, 'milk', prices).choice?.productId, 'nadec1L'); // generic → cheapest same kind
});

test('D38: occasion quantities may use bulk sizes and cover the need', () => {
  const prices = [rec('lulu', 'rice10kg', 70), rec('lulu', 'rice25kg', 140)];
  const { choice } = choose({ ...riceItem, totalQuantity: 30000 }, 'rice', prices);
  assert.ok(choice);
  assert.ok(choice.units >= 30000);
  assert.equal(choice.cost, sar(210)); // 3 × 10kg beats 2 × 25kg (SAR 280)
});

test('D50: "Almarai or Nadec" → either brand is fine, the better value wins; other brands are not used', () => {
  const item: ItemRequest = { id: 'milk', label: 'حليب المراعي او نادك', kind: 'milk.fresh.full_fat', brands: ['Almarai', 'Nadec'] };
  const { choice } = choose(item, 'milk', [rec('lulu', 'almarai1L', 6), rec('lulu', 'nadec1L', 5.5)]);
  assert.equal(choice?.productId, 'nadec1L');
  const onlyAlmarai: ItemRequest = { ...item, brands: ['Almarai'] };
  assert.equal(choose(onlyAlmarai, 'milk', [rec('lulu', 'almarai1L', 6), rec('lulu', 'nadec1L', 5.5)]).choice?.productId, 'almarai1L');
});
