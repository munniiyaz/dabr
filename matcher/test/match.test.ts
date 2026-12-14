import { test } from 'node:test';
import assert from 'node:assert/strict';
import { groupListings, parseListing } from '../src/index.ts';

let n = 0;
const L = (storeId: string, rawName: string, extra: { sizeText?: string; priceText?: string } = {}) =>
  parseListing({ listingId: `${storeId}-${++n}`, storeId, rawName, price: 100, ...extra });

const groupOf = (ls: ReturnType<typeof L>[], name: string) => {
  const { groups } = groupListings(ls);
  return groups.find((g) => g.listings.some((l) => l.rawName === name));
};

test('[D45] same product, different word order across stores → one group, high', () => {
  const g = groupOf([L('danube', 'Almarai Full Fat Fresh Milk 2L'), L('carrefour', 'Almarai Fresh Milk Full Fat 2L')], 'Almarai Full Fat Fresh Milk 2L');
  assert.equal(g?.listings.length, 2);
  assert.equal(g?.confidence, 'high');
});

test('[D45] different sizes are different products', () => {
  const g = groupOf([L('a', 'Almarai Fresh Milk Full Fat 2L'), L('b', 'Almarai Fresh Milk Full Fat 2.85L')], 'Almarai Fresh Milk Full Fat 2L');
  assert.equal(g?.listings.length, 1);
});

test('[D45] different variants (scent) are not matched', () => {
  const g = groupOf([L('a', 'Fairy Dishwashing Liquid Lemon 1L'), L('b', 'Fairy Dishwashing Liquid Original 1L')], 'Fairy Dishwashing Liquid Lemon 1L');
  assert.equal(g?.listings.length, 1);
});

test('[D45] a different line of the same brand is not matched ("Pure" vs "Mezze Extra Long")', () => {
  const g = groupOf([L('a', 'Tilda Pure Basmati Rice 5kg'), L('b', 'Tilda Mezze Extra Long Basmati Rice Gluten Free 5kg')], 'Tilda Pure Basmati Rice 5kg');
  assert.equal(g?.listings.length, 1);
});

test('[D45] Arabic and English names of the same product match at medium', () => {
  const g = groupOf([L('lulu', 'Almarai Laban Full Fat 2L'), L('othaim', 'لبن المراعي كامل الدسم ٢ لتر')], 'Almarai Laban Full Fat 2L');
  assert.equal(g?.listings.length, 2);
  assert.equal(g?.confidence, 'medium');
});

test('[D45] ambiguous listing (fits two different products of another store) stays alone', () => {
  const ls = [L('danube', 'Rabea Express Tea 100Tea Bags'), L('danube', 'Rabea Extra Strong Tea 100Tea Bags'), L('othaim', 'شاي ربيع أكياس ١٠٠ كيس')];
  const g = groupOf(ls, 'شاي ربيع أكياس ١٠٠ كيس');
  assert.equal(g?.listings.length, 1);
});

test('[D37] loose produce matches across per-kg and tray pricing; variety still separates', () => {
  const ls = [L('carrefour', 'Selected Fresh Tomato', { priceText: 'SAR 4.20/Kg' }), L('danube', 'Tomato (Tray) 900g'), L('danube', 'Vine Tomatoes 1 kg')];
  const plain = groupOf(ls, 'Selected Fresh Tomato');
  assert.deepEqual(plain?.listings.map((l) => l.rawName).sort(), ['Selected Fresh Tomato', 'Tomato (Tray) 900g']);
});

test('[D45] low-confidence listings are never grouped', () => {
  const { ungrouped } = groupListings([L('a', 'Goody Spaghetti'), L('b', 'Goody Spaghetti 450g')]);
  assert.equal(ungrouped.length, 1);
});
