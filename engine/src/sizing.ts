// Size choice per item per store [D24, D27, D37, D38].

import { CONFIG } from './config.ts';
import { effectivePrice, isMember, isUsable, priceTier } from './quality.ts';
import type {
  BuyMode,
  ItemChoice,
  ItemRequest,
  KindReference,
  Offer,
  PriceRecord,
  Product,
  Store,
  TipCandidate,
  UserContext,
} from './types.ts';

interface Candidate {
  product: Product;
  record: PriceRecord;
  packs: number;
  units: number;
  cost: number;
  unitPrice: number;
  offerUsed?: Offer;
}

/** The reference quantity the item is compared at [D24, D25, D38]. */
export function referenceQuantity(item: ItemRequest, ref: KindReference): number {
  if (item.totalQuantity !== undefined) return item.totalQuantity;
  if (item.targetSize !== undefined) return item.targetSize;
  if (item.sizeWord === 'big') return ref.maxSize;
  if (item.sizeWord === 'small') return ref.minSize;
  return ref.commonSize;
}

function offerApplies(offer: Offer | undefined, storeId: string, context: UserContext): offer is Offer {
  if (!offer) return false;
  return !offer.memberOnly || isMember(storeId, context);
}

/** Cost of buying the offer's bundle, in halalas. */
function offerBundle(offer: Offer, singlePrice: number): { packs: number; cost: number } {
  if (offer.type === 'multi_buy') return { packs: offer.buy, cost: offer.pay * singlePrice };
  return { packs: offer.qty, cost: offer.price };
}

function makeCandidate(
  product: Product,
  record: PriceRecord,
  packs: number,
  cost: number,
  offerUsed?: Offer,
): Candidate {
  const units = packs * product.size;
  return { product, record, packs, units, cost, unitPrice: cost / units, offerUsed };
}

function closestTo<T extends Candidate>(list: T[], target: number): T | undefined {
  let best: T | undefined;
  for (const c of list) {
    if (!best) {
      best = c;
      continue;
    }
    const d = Math.abs(c.units - target);
    const bd = Math.abs(best.units - target);
    if (d < bd || (d === bd && c.cost < best.cost)) best = c;
  }
  return best;
}

function bestValue<T extends Candidate>(list: T[]): T | undefined {
  let best: T | undefined;
  for (const c of list) {
    if (!best) {
      best = c;
      continue;
    }
    // Lower per-unit price wins; near-ties (0.5%) go to the lower bill.
    const rel = (c.unitPrice - best.unitPrice) / best.unitPrice;
    if (rel < -0.005 || (Math.abs(rel) <= 0.005 && c.cost < best.cost)) best = c;
  }
  return best;
}

export interface SizingResult {
  choice: ItemChoice | null;
  tip: TipCandidate | null;
}

/**
 * Pick what to buy for one item at one store in one mode.
 * - Named brand respected [D7]; same kind only.
 * - Each store uses its own best option [D25].
 * - Prices are what the user would actually pay [D27 rule 1].
 */
export function chooseForStore(
  item: ItemRequest,
  ref: KindReference,
  store: Store,
  mode: BuyMode,
  products: Product[],
  prices: PriceRecord[],
  context: UserContext,
): SizingResult {
  const isOccasion = item.totalQuantity !== undefined;
  const refQty = referenceQuantity(item, ref);
  const productById = new Map(products.map((p) => [p.id, p]));

  const singles: Candidate[] = [];
  const bundles: Candidate[] = [];

  for (const record of prices) {
    if (record.storeId !== store.id) continue;
    const product = productById.get(record.productId);
    if (!product || product.kind !== item.kind) continue;
    if (item.brand && product.brand !== item.brand) continue;
    if (item.brands && item.brands.length > 0 && !item.brands.includes(product.brand)) continue; // "A or B" [D50]
    if (!isUsable(record, product, store, mode, context)) continue;
    const price = effectivePrice(record, context);
    if (price === null) continue;

    if (isOccasion) {
      // Occasion quantities may use bulk sizes [D38]: enough packs to cover the need.
      const packs = Math.max(1, Math.ceil(refQty / product.size));
      singles.push(makeCandidate(product, record, packs, packs * price));
      if (offerApplies(record.offer, store.id, context)) {
        const b = offerBundle(record.offer, price);
        const sets = Math.max(1, Math.ceil(packs / b.packs));
        bundles.push(makeCandidate(product, record, sets * b.packs, sets * b.cost, record.offer));
      }
      continue;
    }

    // Normal household range only [D24].
    if (product.size < ref.minSize || product.size > ref.maxSize) continue;
    singles.push(makeCandidate(product, record, 1, price));
    if (offerApplies(record.offer, store.id, context)) {
      const b = offerBundle(record.offer, price);
      // A multi-buy must stay a household amount [D27 rule 2].
      if (b.packs * product.size <= ref.maxSize * CONFIG.multiBuyMaxRangeFactor) {
        bundles.push(makeCandidate(product, record, b.packs, b.cost, record.offer));
      }
    }
  }

  if (singles.length === 0) return { choice: null, tip: null };

  let picked: Candidate | undefined;
  let tip: TipCandidate | null = null;

  if (isOccasion) {
    // Covering the same need: cheapest bill wins.
    picked = [...singles, ...bundles].reduce((a, b) => (b.cost < a.cost ? b : a));
  } else if (item.targetSize !== undefined || item.sizeWord !== undefined) {
    // The user asked for a size (or we learned it): closest pack to it.
    picked = closestTo(singles, refQty);
  } else if (ref.isFresh) {
    // Fresh: common pack by default [D24]; multi-buys are tips only [D27 rule 2].
    picked = closestTo(singles, ref.commonSize);
    const better = bestValue(singles.filter((c) => c.units > (picked?.units ?? 0)));
    if (picked && better) {
      const saving = (picked.unitPrice - better.unitPrice) / picked.unitPrice;
      if (saving >= CONFIG.freshSizeTipMinSaving) {
        tip = {
          type: 'bigger_size',
          itemId: item.id,
          storeId: store.id,
          mode,
          productId: better.product.id,
          productName: better.product.name,
          cost: better.cost,
          unitPrice: better.unitPrice,
          unitSaving: saving,
        };
      }
    }
  } else {
    // Long-life: best value per unit, without stepping up past ~2× the common pack's price [D24, D27 rule 2].
    const anchor = closestTo(singles, ref.commonSize);
    const cap = (anchor?.cost ?? Infinity) * CONFIG.stepUpCostCap;
    const allowed = [...singles, ...bundles].filter((c) => c.cost <= cap);
    picked = bestValue(allowed.length > 0 ? allowed : singles);
  }

  if (!picked) return { choice: null, tip: null };

  const choice: ItemChoice = {
    itemId: item.id,
    storeId: store.id,
    mode,
    productId: picked.product.id,
    productName: picked.product.name,
    packs: picked.packs,
    units: picked.units,
    cost: picked.cost,
    unitPrice: picked.unitPrice,
    referenceQuantity: refQty,
    valueCost: Math.round(picked.unitPrice * refQty),
    offerUsed: picked.offerUsed,
    priceTier: priceTier(picked.record, picked.product, context.now),
    match: picked.record.match,
    channel: picked.record.channel,
    collectedAt: picked.record.collectedAt,
  };
  return { choice, tip };
}
