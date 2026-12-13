// Quality gate [D3, D22, D28, D33, D45]: which prices may be used at all.

import { CONFIG } from './config.ts';
import type { BuyMode, PriceRecord, PriceTier, Product, Store, UserContext } from './types.ts';

const HOUR_MS = 3_600_000;

/** Freshness tier of a price [D28]. Flyers are judged by their validity window instead. */
export function priceTier(record: PriceRecord, product: Product, now: string): PriceTier {
  const nowMs = Date.parse(now);
  if (record.channel === 'flyer') {
    const from = record.validFrom ? Date.parse(record.validFrom) : -Infinity;
    const to = record.validTo ? Date.parse(record.validTo) : Infinity;
    // Expired or not-yet-valid flyer offers are never shown [D3].
    return nowMs >= from && nowMs <= to ? 'fresh' : 'too_old';
  }
  const ageHours = (nowMs - Date.parse(record.collectedAt)) / HOUR_MS;
  const limits = product.isFresh ? CONFIG.freshness.freshItems : CONFIG.freshness.longLifeItems;
  if (ageHours <= limits.freshHours) return 'fresh';
  if (ageHours <= limits.agingHours) return 'aging';
  return 'too_old';
}

/** Can this price be used when buying from this store in this mode? [D33 in-store rule] */
export function channelFitsMode(record: PriceRecord, store: Store, mode: BuyMode): boolean {
  if (mode === 'online') return record.channel === 'online' && store.online !== undefined;
  // In-store: only prices known to be valid on the shelf.
  if (store.inStore !== true) return false;
  if (record.channel === 'in_store' || record.channel === 'flyer') return true;
  return record.channel === 'online' && store.onlinePriceEqualsShelf === true;
}

/** Full gate: stock, match confidence, channel, freshness. */
export function isUsable(
  record: PriceRecord,
  product: Product,
  store: Store,
  mode: BuyMode,
  context: UserContext,
): boolean {
  if (!record.inStock) return false;
  if (record.match === 'low') return false; // low-confidence matches are not compared [D45]
  if (!channelFitsMode(record, store, mode)) return false;
  return priceTier(record, product, context.now) !== 'too_old';
}

export function isMember(storeId: string, context: UserContext): boolean {
  return (context.memberStoreIds ?? []).includes(storeId);
}

/**
 * The single-pack price this user would pay [D27 rule 4]:
 * a member-only price counts only for members; otherwise the regular price, if known.
 */
export function effectivePrice(record: PriceRecord, context: UserContext): number | null {
  if (record.priceIsMemberOnly && !isMember(record.storeId, context)) {
    return record.regularPrice ?? null;
  }
  return record.price;
}
