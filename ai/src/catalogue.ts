// Turns raw store listings into the engine's catalogue: products, prices, kinds [D24, D27, D45].
// This is the test-slice bridge; in production the same shapes come from the database.

import { groupListings, parseListing, KIND_RULES, westernDigits, type RawListingLike } from '../../matcher/src/index.ts';
import type { KindReference, Offer, PriceRecord, Product, Store } from '../../engine/src/index.ts';

export interface RawListing extends RawListingLike {
  capturedAt: string;
  channel: 'online' | 'flyer' | 'in_store';
  wasPrice?: number;
  memberOnly?: boolean;
  offerText?: string;
  validFrom?: string;
  validTo?: string;
  url?: string;
}

export interface Catalogue {
  products: Product[];
  prices: PriceRecord[];
  stores: Store[];
  kinds: KindReference[];
  /** Brands per kind, for the AI's vocabulary and for checking its readings. */
  brandsByKind: Map<string, Set<string>>;
  /** Store page per product per store (deep links, D21). */
  urls: Map<string, string>;
}

/**
 * Stores in the test slice. Delivery fees here are TEST VALUES, not collected data:
 * real fees, minimum orders and coverage come from each store's website during data collection.
 */
export const TEST_STORES: Store[] = [
  { id: 'carrefour', name: 'Carrefour', online: { deliveryFee: 1500, freeDeliveryOver: 20000 }, inStore: true },
  { id: 'lulu', name: 'LuLu', online: { deliveryFee: 1000, freeDeliveryOver: 15000 }, inStore: true },
  { id: 'danube', name: 'Danube', online: { deliveryFee: 1500, minOrder: 7500 }, inStore: true, onlinePriceEqualsShelf: true },
  { id: 'othaim', name: 'Othaim', inStore: true },
];

/** Multi-buy offers written on listings [D27]. Percent-off and countdown texts are already in the price. */
export function parseOffer(text: string | undefined): Offer | undefined {
  if (!text) return undefined;
  const t = westernDigits(text).toLowerCase();
  const bundle = t.match(/(\d+)\s*for\s*(?:sar\s*)?(\d+(?:\.\d+)?)/);
  if (bundle) return { type: 'bundle_price', qty: Number(bundle[1]), price: Math.round(Number(bundle[2]) * 100) };
  const bxgy = t.match(/buy\s*(\d+)\s*get\s*(\d+)\s*free/) ?? t.match(/اشتر\s*(\d+)\s*واحصل\s*على\s*(\d+)\s*مجان/);
  if (bxgy) {
    const buy = Number(bxgy[1]);
    const free = Number(bxgy[2]);
    return { type: 'multi_buy', buy: buy + free, pay: buy };
  }
  return undefined;
}

const unitOf = (kind: string): KindReference['unit'] => (KIND_RULES.find((r) => r.kind === kind || kind.startsWith(`${r.kind}.`))?.unit ?? 'g') as KindReference['unit'];
const freshOf = (kind: string): boolean => KIND_RULES.find((r) => r.kind === kind || kind.startsWith(`${r.kind}.`))?.isFresh ?? false;

export function buildCatalogue(listings: RawListing[], stores: Store[] = TEST_STORES): Catalogue {
  const byId = new Map(listings.map((l) => [l.listingId, l]));
  const { groups } = groupListings(listings.map(parseListing));

  const products: Product[] = [];
  const prices: PriceRecord[] = [];
  const brandsByKind = new Map<string, Set<string>>();
  const urls = new Map<string, string>();
  const sizesByKind = new Map<string, Map<number, Set<string>>>();

  for (const g of groups) {
    const first = g.listings[0];
    if (!first) continue;
    // A multipack listing ("2*1.5L") is bought as one pack of the total size.
    const size = g.size * Math.max(1, g.packCount);
    const product: Product = {
      id: g.groupId,
      name: first.rawName,
      brand: g.brand,
      kind: g.kind,
      size,
      unit: unitOf(g.kind),
      isFresh: freshOf(g.kind),
    };
    products.push(product);
    if (!brandsByKind.has(g.kind)) brandsByKind.set(g.kind, new Set());
    if (g.brand !== 'generic') brandsByKind.get(g.kind)?.add(g.brand);
    if (!sizesByKind.has(g.kind)) sizesByKind.set(g.kind, new Map());

    for (const p of g.listings) {
      const raw = byId.get(p.listingId);
      if (!raw) continue;
      const stores = sizesByKind.get(g.kind)?.get(size) ?? new Set<string>();
      stores.add(raw.storeId);
      sizesByKind.get(g.kind)?.set(size, stores);
      const offer = parseOffer(raw.offerText);
      prices.push({
        storeId: raw.storeId,
        productId: product.id,
        price: raw.price,
        regularPrice: raw.wasPrice,
        priceIsMemberOnly: raw.memberOnly === true && !offer ? true : undefined,
        offer: offer && raw.memberOnly ? { ...offer, memberOnly: true } : offer,
        channel: raw.channel,
        collectedAt: raw.capturedAt,
        validFrom: raw.validFrom,
        validTo: raw.validTo,
        inStock: raw.inStock !== false,
        match: g.listings.length > 1 ? g.confidence : p.confidence,
      });
      if (raw.url) urls.set(`${product.id}@${raw.storeId}`, raw.url);
    }
  }

  // Household range and common pack per kind, measured from our own data [D24].
  const kinds: KindReference[] = [];
  for (const [kind, sizes] of sizesByKind) {
    const all = [...sizes.keys()].sort((a, b) => a - b);
    const common = [...sizes.entries()].sort((a, b) => b[1].size - a[1].size || a[0] - b[0])[0]?.[0] ?? all[0] ?? 0;
    kinds.push({ kind, unit: unitOf(kind), isFresh: freshOf(kind), minSize: all[0] ?? 0, maxSize: all[all.length - 1] ?? 0, commonSize: common });
  }

  return { products, prices, stores, kinds, brandsByKind, urls };
}
