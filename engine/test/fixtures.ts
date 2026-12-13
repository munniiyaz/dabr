// Small hand-made catalogue for engine tests. Real store data comes later (test slice, D47).

import { sar } from '../src/money.ts';
import type { KindReference, PriceRecord, Product, Store, UserContext } from '../src/types.ts';

export const NOW = '2026-12-13T10:00:00Z';
export const HOURS_AGO = (h: number): string => new Date(Date.parse(NOW) - h * 3_600_000).toISOString();

export const stores: Record<string, Store> = {
  carrefour: {
    id: 'carrefour',
    name: 'Carrefour',
    online: { deliveryFee: sar(15), freeDeliveryOver: sar(200) },
    inStore: true,
  },
  lulu: {
    id: 'lulu',
    name: 'LuLu',
    online: { deliveryFee: sar(10), freeDeliveryOver: sar(150) },
    inStore: true,
  },
  danube: {
    id: 'danube',
    name: 'Danube',
    online: { deliveryFee: sar(15), minOrder: sar(75) },
    inStore: true,
    onlinePriceEqualsShelf: true,
  },
  othaim: { id: 'othaim', name: 'Othaim', inStore: true },
};

export const kinds: Record<string, KindReference> = {
  milk: { kind: 'milk.fresh.full_fat', unit: 'ml', isFresh: true, minSize: 1000, maxSize: 2850, commonSize: 1000 },
  rice: { kind: 'rice.basmati', unit: 'g', isFresh: false, minSize: 2000, maxSize: 10000, commonSize: 5000 },
  soap: { kind: 'dish_soap', unit: 'ml', isFresh: false, minSize: 400, maxSize: 1500, commonSize: 750 },
  sugar: { kind: 'sugar.white', unit: 'g', isFresh: false, minSize: 1000, maxSize: 10000, commonSize: 2000 },
};

export const products: Record<string, Product> = {
  almarai1L: { id: 'almarai1L', name: 'Almarai Fresh Milk Full Fat 1L', brand: 'Almarai', kind: 'milk.fresh.full_fat', size: 1000, unit: 'ml', isFresh: true },
  almarai2L: { id: 'almarai2L', name: 'Almarai Fresh Milk Full Fat 2L', brand: 'Almarai', kind: 'milk.fresh.full_fat', size: 2000, unit: 'ml', isFresh: true },
  nadec1L: { id: 'nadec1L', name: 'Nadec Fresh Milk Full Fat 1L', brand: 'Nadec', kind: 'milk.fresh.full_fat', size: 1000, unit: 'ml', isFresh: true },
  rice2kg: { id: 'rice2kg', name: 'Abu Kass Basmati 2kg', brand: 'Abu Kass', kind: 'rice.basmati', size: 2000, unit: 'g', isFresh: false },
  rice5kg: { id: 'rice5kg', name: 'Abu Kass Basmati 5kg', brand: 'Abu Kass', kind: 'rice.basmati', size: 5000, unit: 'g', isFresh: false },
  rice10kg: { id: 'rice10kg', name: 'Abu Kass Basmati 10kg', brand: 'Abu Kass', kind: 'rice.basmati', size: 10000, unit: 'g', isFresh: false },
  rice25kg: { id: 'rice25kg', name: 'Abu Kass Basmati 25kg', brand: 'Abu Kass', kind: 'rice.basmati', size: 25000, unit: 'g', isFresh: false },
  fairy750: { id: 'fairy750', name: 'Fairy Dish Soap 750ml', brand: 'Fairy', kind: 'dish_soap', size: 750, unit: 'ml', isFresh: false },
  sugar2kg: { id: 'sugar2kg', name: 'Al Osra Sugar 2kg', brand: 'Al Osra', kind: 'sugar.white', size: 2000, unit: 'g', isFresh: false },
};

/** Build a price record with sensible test defaults (online, in stock, high match, collected 2h ago). */
export function rec(storeId: string, productId: string, priceSar: number, extra: Partial<PriceRecord> = {}): PriceRecord {
  return {
    storeId,
    productId,
    price: sar(priceSar),
    channel: 'online',
    collectedAt: HOURS_AGO(2),
    inStock: true,
    match: 'high',
    ...extra,
  };
}

export function ctx(extra: Partial<UserContext> = {}): UserContext {
  return { now: NOW, ...extra };
}

export const allProducts = (): Product[] => Object.values(products);
export const allKinds = (): KindReference[] => Object.values(kinds);
