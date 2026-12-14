import { test } from 'node:test';
import assert from 'node:assert/strict';
import { classify, normalize, parseListing } from '../src/index.ts';

const L = (rawName: string, extra: Partial<{ sizeText: string; priceText: string; storeId: string }> = {}) =>
  parseListing({ listingId: rawName, storeId: extra.storeId ?? 's', rawName, price: 100, sizeText: extra.sizeText, priceText: extra.priceText });

test('[D45] brand + kind + size from a clean English name', () => {
  const p = L('Almarai Full Fat Fresh Milk 2L');
  assert.equal(p.brand, 'Almarai');
  assert.equal(p.kind, 'milk.fresh.full_fat');
  assert.equal(p.size?.size, 2000);
  assert.equal(p.confidence, 'high');
});

test('[D45] Arabic flyer name with Arabic-Indic digits', () => {
  const p = L('حليب المراعي طازج كامل الدسم ٢ لتر');
  assert.equal(p.brand, 'Almarai');
  assert.equal(p.kind, 'milk.fresh.full_fat');
  assert.equal(p.size?.size, 2000);
  assert.equal(p.confidence, 'medium'); // Arabic-only names can't be compared word for word
});

test('[D24] multipacks: "2*1.5L" is two packs of 1.5 L', () => {
  const p = L('Pril Dish Washing Liqud Lemon (Special Offer) 2*950ml');
  assert.equal(p.kind, 'dish_soap');
  assert.equal(p.size?.packCount, 2);
  assert.equal(p.size?.size, 950);
});

test('[D24] counts: "16+4Rolls", "100Tea Bags", "30Eggs"', () => {
  assert.equal(L('Fine Toilet Paper 16+4Rolls').size?.size, 20);
  assert.equal(L('Rabea Extra Strong Tea 100Tea Bags').size?.size, 100);
  assert.equal(L('Saha Fresh Large Eggs 30Eggs').size?.size, 30);
});

test('[D24] the baby weight range is not a count: "Size 4+ (10-16 KG) 64Diapers"', () => {
  const p = L('Huggies Extra Care Baby Diapers Size 4+ (10-16 KG) 64Diapers');
  assert.equal(p.kind, 'diapers.size4plus');
  assert.equal(p.size?.size, 64);
});

test('[D37] produce: per-kg pricing and approximate-weight trays', () => {
  const a = L('Selected Fresh Tomato', { priceText: 'SAR 4.20/Kg' });
  assert.equal(a.kind, 'produce.tomato');
  assert.equal(a.brand, 'generic');
  assert.equal(a.size?.perKg, true);
  assert.equal(L('Tomato Imported', { sizeText: '500 g approx. weight' }).size?.size, 500);
});

test('[D45] size only in a separate field lowers confidence to medium', () => {
  const p = L('Almarai Laban Full Fat', { sizeText: '1 Litre' });
  assert.equal(p.size?.size, 1000);
  assert.equal(p.confidence, 'medium');
});

test('[D45] missing size → low confidence (never compared)', () => {
  assert.equal(L('Goody Spaghetti').confidence, 'low');
});

test('[D7] scent words and look-alike words do not change the kind', () => {
  assert.equal(classify(normalize('Gento Dishwashing Liquid Apple Scent 1L'))?.kind, 'dish_soap');
  assert.equal(classify(normalize('Long Watermelon Slices (Tray) 450g'))?.kind, 'produce.watermelon');
  assert.equal(classify(normalize('Honeyglow Pineapple 1pc')), null);
  assert.equal(classify(normalize('Sprite Lemon-Lime Flavoured Soft Drink 6*355ml')), null);
  assert.equal(classify(normalize('Danube Bakery Samoli with Milk Medium Size 200g'))?.kind, 'bread.samoli');
  assert.equal(classify(normalize('تمر سكري ١ كجم'))?.kind, 'dates.sukkari');
});

test('[D7] things that are not the kind stay unknown', () => {
  for (const n of ['Finish Dishwasher Detergent Salt 2kg', 'Shattaf Hand Shower 1 Pc', 'Huggies Extra Care Culottes Diapers Size 4 84Diapers', 'Almarai Strawberry Milk 1L'])
    assert.equal(classify(normalize(n)), null, n);
});

test('[D45] typos in real data still parse ("Potatoe", "Daipers")', () => {
  assert.equal(L('Potatoe Baladi (Bag) 1.8kg').kind, 'produce.potato');
  assert.equal(L('BabyJoy Compressed Diamond Channels Daipers Size 4 Large (10-18 KG) 48Diapers').kind, 'diapers.size4');
});
