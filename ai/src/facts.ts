// Step 2 of a turn: turn the reading into engine requests, run the engine, and pack its result as "facts" for the writer.
// Every number the writer may use is in these facts [D46].

import { runBasket, type BasketOption, type BasketResult, type ItemRequest, type UserContext } from '../../engine/src/index.ts';
import { findBrand, normalize } from '../../matcher/src/index.ts';
import type { Catalogue } from './catalogue.ts';
import type { ReadItem, Reading } from './understand.ts';

export interface Resolved {
  requests: ItemRequest[];
  /** Item id → the reading it came from. */
  byId: Map<string, ReadItem>;
  conditional: Array<{ id: string; item: ReadItem; request: ItemRequest }>;
  questions: ReadItem[];
  outOfScope: ReadItem[];
  /** Items the catalogue has no kind for: reported as not found [D36]. */
  noKind: ReadItem[];
}

/** Model brand names → the catalogue's spelling (or the model's, if the catalogue doesn't know it). */
export function canonicalBrand(name: string, known: Set<string>): string {
  for (const k of known) if (k.toLowerCase() === name.toLowerCase()) return k;
  const hit = findBrand(normalize(name));
  return hit?.brand ?? name;
}

export function resolve(reading: Reading, catalogue: Catalogue): Resolved {
  const kindRefs = new Map(catalogue.kinds.map((k) => [k.kind, k]));
  const out: Resolved = { requests: [], byId: new Map(), conditional: [], questions: [], outOfScope: [], noKind: [] };

  reading.items.forEach((item, i) => {
    if (item.handling === 'ask') return void out.questions.push(item);
    if (item.handling === 'out_of_scope') return void out.outOfScope.push(item);
    const ref = item.kind ? kindRefs.get(item.kind) : undefined;
    if (!ref) return void out.noKind.push(item);

    const known = catalogue.brandsByKind.get(ref.kind) ?? new Set<string>();
    const brands = [...new Set(item.brands.map((b) => canonicalBrand(b, known)))];
    const id = `i${i + 1}`;
    const request: ItemRequest = { id, label: item.text, kind: ref.kind };
    if (brands.length === 1) request.brand = brands[0];
    if (brands.length > 1) request.brands = brands;
    if (item.sizeWord) request.sizeWord = item.sizeWord;
    // A stated count means that many packs (or pieces, for kinds counted in pieces) in total [D50 clarification].
    if (item.quantity && item.quantity.count > 1) {
      request.totalQuantity = ref.unit === 'piece' && /piece|egg|حب/.test(item.quantity.unit) ? item.quantity.count : item.quantity.count * ref.commonSize;
    }
    out.byId.set(id, item);
    if (item.handling === 'conditional') out.conditional.push({ id, item, request });
    else out.requests.push(request);
  });
  return out;
}

// ---------- formatting (the only place numbers are written for the writer) ----------

export const sarText = (halalas: number): string => (halalas / 100).toFixed(2);

export function sizeText(size: number, unit: string): string {
  const trim = (n: number): string => String(Math.round(n * 100) / 100);
  if (unit === 'ml') return size >= 1000 ? `${trim(size / 1000)}L` : `${size}ml`;
  if (unit === 'g') return size >= 1000 ? `${trim(size / 1000)}kg` : `${size}g`;
  if (unit === 'piece') return `${size} pcs`;
  return `${size} ${unit}`;
}

const MODE_TEXT = { online: 'delivery', in_store: 'in store' } as const;

export interface OptionFacts {
  stores: string;
  total: string;
  itemsCovered: number;
  missing: string[];
  parts: Array<{
    store: string;
    how: 'delivery' | 'in store';
    itemsCost: string;
    deliveryFee: string;
    lines: Array<{ item: string; product: string; size: string; packs: number; price: string; offer?: string }>;
  }>;
}

export interface Facts {
  itemsRequested: number;
  itemsPriced: number;
  storesChecked: string[];
  bestSingleStore: OptionFacts | null;
  bestSplit: OptionFacts | null;
  /** How much less the split costs than the best single store (only when it is less). */
  splitIsLessBy: string | null;
  /** How much more the split costs (only when it is more, e.g. it adds an item the single store lacks) [D28]. */
  splitCostsMoreBy: string | null;
  noSplitBecause: 'no_cheaper_split' | 'split_too_small_to_be_worth_it' | null;
  threeStoreSplit: OptionFacts | null;
  onlyFoundInOneStore: Array<{ item: string; store: string }>;
  notFound: string[];
  outOfScope: string[];
  questions: Array<{ item: string; question: string; options: string[] }>;
  assumptions: Array<{ item: string; line: string }>;
  tips: Array<{ item: string; store: string; product: string; price: string; betterValuePerUnitByPercent: number }>;
  caveats: Array<{ type: string; item: string | null; store: string; detail: string | null }>;
  onlyIfGoodPrice: Array<{
    item: string;
    cheapest: { store: string; product: string; price: string } | null;
    otherStores: Array<{ store: string; price: string }>;
    note: 'no_price_history_yet_judge_only_against_other_stores';
  }>;
  /** Some items wait on a question: the result covers the rest [D9]. */
  partial: boolean;
}

export function buildFacts(reading: Reading, resolved: Resolved, result: BasketResult, conditionalResults: Map<string, BasketResult>, catalogue: Catalogue): Facts {
  const storeName = (id: string): string => catalogue.stores.find((s) => s.id === id)?.name ?? id;
  const productById = new Map(catalogue.products.map((p) => [p.id, p]));
  const label = (id: string): string => resolved.byId.get(id)?.text ?? id;

  const option = (o: BasketOption | null): OptionFacts | null => {
    if (!o) return null;
    return {
      stores: o.parts.map((p) => `${storeName(p.storeId)} (${MODE_TEXT[p.mode]})`).join(' + '),
      total: sarText(o.realTotal),
      itemsCovered: o.parts.reduce((n, p) => n + p.lines.length, 0),
      missing: o.missingItemIds.map(label),
      parts: o.parts.map((p) => ({
        store: storeName(p.storeId),
        how: MODE_TEXT[p.mode],
        itemsCost: sarText(p.subtotal),
        deliveryFee: sarText(p.fee),
        lines: p.lines.map((l) => {
          const prod = productById.get(l.productId);
          const offer = l.offerUsed
            ? l.offerUsed.type === 'multi_buy'
              ? `buy ${l.offerUsed.buy} pay ${l.offerUsed.pay}`
              : `${l.offerUsed.qty} for ${sarText(l.offerUsed.price)}`
            : undefined;
          return {
            item: label(l.itemId),
            product: l.productName,
            size: prod ? sizeText(prod.size, prod.unit) : '',
            packs: l.packs,
            price: sarText(l.cost),
            ...(offer ? { offer } : {}),
          };
        }),
      })),
    };
  };

  const best = option(result.bestSingle);
  const split = option(result.bestSplit);

  // Tips: best first; the writer may use at most 1–2 [D42].
  // One tip per item (the same tip can come from the delivery and the in-store run).
  const tipItems = new Set<string>();
  const tips = [...result.tips]
    .sort((a, b) => b.unitSaving - a.unitSaving)
    .filter((t) => (tipItems.has(t.itemId) ? false : (tipItems.add(t.itemId), true)))
    .slice(0, 3)
    .map((t) => ({ item: label(t.itemId), store: storeName(t.storeId), product: t.productName, price: sarText(t.cost), betterValuePerUnitByPercent: Math.round(t.unitSaving * 100) }));

  const caveatSource = [...(result.bestSingle?.caveats ?? []), ...(result.bestSplit?.caveats ?? [])];
  const seen = new Set<string>();
  const caveats = caveatSource
    .filter((c) => {
      const k = `${c.type}|${c.itemId}|${c.storeId}`;
      if (seen.has(k)) return false;
      seen.add(k);
      return true;
    })
    .map((c) => ({
      type: c.type,
      item: c.itemId ? label(c.itemId) : null,
      store: storeName(c.storeId),
      detail: c.type === 'below_min_order' && c.detail ? sarText(Number(c.detail)) : c.type === 'far_store' && c.detail ? `${c.detail} min drive` : null,
    }));

  const onlyIfGoodPrice = resolved.conditional.map(({ id, item }) => {
    const r = conditionalResults.get(id);
    const opts = r?.singleOptions ?? [];
    const lineOf = (o: BasketOption) => o.parts[0]?.lines[0];
    const first = opts[0];
    const firstLine = first ? lineOf(first) : undefined;
    return {
      item: item.text,
      cheapest: first && firstLine ? { store: storeName(first.parts[0]?.storeId ?? ''), product: firstLine.productName, price: sarText(firstLine.cost) } : null,
      otherStores: opts.slice(1).flatMap((o) => {
        const l = lineOf(o);
        return l ? [{ store: storeName(o.parts[0]?.storeId ?? ''), price: sarText(l.cost) }] : [];
      }),
      note: 'no_price_history_yet_judge_only_against_other_stores' as const,
    };
  });

  const priced = resolved.requests.length;
  return {
    itemsRequested: reading.items.length,
    itemsPriced: priced - result.notFoundItemIds.length,
    storesChecked: catalogue.stores.map((s) => s.name),
    bestSingleStore: best,
    bestSplit: split,
    splitIsLessBy: result.bestSingle && result.bestSplit && result.bestSplit.realTotal < result.bestSingle.realTotal ? sarText(result.bestSingle.realTotal - result.bestSplit.realTotal) : null,
    splitCostsMoreBy: result.bestSingle && result.bestSplit && result.bestSplit.realTotal > result.bestSingle.realTotal ? sarText(result.bestSplit.realTotal - result.bestSingle.realTotal) : null,
    noSplitBecause: result.splitNote === 'tiny_split' ? 'split_too_small_to_be_worth_it' : result.splitNote === 'no_cheaper_split' ? 'no_cheaper_split' : null,
    threeStoreSplit: option(result.threeStoreMention),
    onlyFoundInOneStore: result.singleStoreItemIds.map((id) => {
      const where = result.singleOptions.find((o) => o.parts.some((p) => p.lines.some((l) => l.itemId === id)));
      return { item: label(id), store: storeName(where?.parts[0]?.storeId ?? '') };
    }),
    notFound: [...result.notFoundItemIds.map(label), ...resolved.noKind.map((i) => i.text)],
    outOfScope: resolved.outOfScope.map((i) => i.text),
    questions: resolved.questions.map((i) => ({ item: i.text, question: i.question?.text ?? '', options: i.question?.options ?? [] })),
    assumptions: reading.items.filter((i) => i.assumption).map((i) => ({ item: i.text, line: i.assumption ?? '' })),
    tips,
    caveats,
    onlyIfGoodPrice,
    partial: resolved.questions.length > 0,
  };
}

/** Run the engine for the resolved list, plus one run per "only if the price is good" item [D50]. */
export function price(resolved: Resolved, catalogue: Catalogue, context: UserContext): { result: BasketResult; conditional: Map<string, BasketResult> } {
  const base = { products: catalogue.products, prices: catalogue.prices, stores: catalogue.stores, kinds: catalogue.kinds, context };
  const result = runBasket({ ...base, items: resolved.requests });
  const conditional = new Map<string, BasketResult>();
  for (const c of resolved.conditional) conditional.set(c.id, runBasket({ ...base, items: [c.request] }));
  return { result, conditional };
}
