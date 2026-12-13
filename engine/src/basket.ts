// Basket engine [D10, D25, D28, D32, D46]: one store vs splits, ranked by value, shown with real totals.

import { CONFIG } from './config.ts';
import { chooseForStore } from './sizing.ts';
import type {
  BasketOption,
  BasketResult,
  BuyMode,
  Caveat,
  EngineInput,
  ItemChoice,
  Store,
  TipCandidate,
  UserContext,
} from './types.ts';

interface Slot {
  key: string;
  store: Store;
  mode: BuyMode;
  lines: Map<string, ItemChoice>;
}

function slotKey(storeId: string, mode: BuyMode): string {
  return `${storeId}:${mode}`;
}

/** Delivery fee for an online part [D2]. In-store parts have no fee. */
export function deliveryFee(store: Store, mode: BuyMode, subtotal: number, context: UserContext): number {
  if (mode !== 'online' || !store.online) return 0;
  if ((context.freeDeliveryStoreIds ?? []).includes(store.id)) return 0;
  const { deliveryFee: fee, freeDeliveryOver } = store.online;
  if (freeDeliveryOver !== undefined && subtotal >= freeDeliveryOver) return 0;
  return fee;
}

function buildOption(
  parts: Array<{ slot: Slot; itemIds: string[] }>,
  wantedItemIds: string[],
  bestElsewhere: Map<string, number>,
  context: UserContext,
): BasketOption {
  const caveats: Caveat[] = [];
  const covered = new Set<string>();
  const builtParts = parts.map(({ slot, itemIds }) => {
    const lines = itemIds.map((id) => slot.lines.get(id)).filter((l): l is ItemChoice => l !== undefined);
    const subtotal = lines.reduce((s, l) => s + l.cost, 0);
    const fee = deliveryFee(slot.store, slot.mode, subtotal, context);
    for (const l of lines) {
      covered.add(l.itemId);
      if (l.priceTier === 'aging') caveats.push({ type: 'aging_price', itemId: l.itemId, storeId: slot.store.id });
      if (l.match === 'medium') caveats.push({ type: 'medium_match', itemId: l.itemId, storeId: slot.store.id });
    }
    const minOrder = slot.store.online?.minOrder;
    if (slot.mode === 'online' && minOrder !== undefined && subtotal < minOrder) {
      caveats.push({ type: 'below_min_order', storeId: slot.store.id, detail: String(minOrder) });
    }
    const drive = context.driveMinutes?.[slot.store.id];
    if (slot.mode === 'in_store' && drive !== undefined && drive > CONFIG.driveNearMinutes) {
      caveats.push({ type: 'far_store', storeId: slot.store.id, detail: String(drive) });
    }
    return { storeId: slot.store.id, mode: slot.mode, lines, subtotal, fee };
  });

  const missingItemIds = wantedItemIds.filter((id) => !covered.has(id));
  const realTotal = builtParts.reduce((s, p) => s + p.subtotal + p.fee, 0);
  // Missing items are costed at their best price elsewhere, so a gap never makes a store look cheaper [D28].
  const missingValue = missingItemIds.reduce((s, id) => s + (bestElsewhere.get(id) ?? 0), 0);
  const valueTotal =
    builtParts.reduce((s, p) => s + p.lines.reduce((v, l) => v + l.valueCost, 0) + p.fee, 0) + missingValue;

  return {
    key: builtParts.map((p) => slotKey(p.storeId, p.mode)).join('+'),
    parts: builtParts,
    missingItemIds,
    realTotal,
    valueTotal,
    caveats,
  };
}

/**
 * Best option: the most complete first (an option missing items is really a hidden split),
 * then by value; near-ties (≤3%) go to the lower real total [D25, D28].
 */
function pickBest(options: BasketOption[]): BasketOption | null {
  if (options.length === 0) return null;
  const minMissing = Math.min(...options.map((o) => o.missingItemIds.length));
  const complete = options.filter((o) => o.missingItemIds.length === minMissing);
  const minValue = Math.min(...complete.map((o) => o.valueTotal));
  const near = complete.filter((o) => o.valueTotal <= minValue * (1 + CONFIG.valueTieShare));
  return near.reduce((a, b) => (b.realTotal < a.realTotal || (b.realTotal === a.realTotal && b.valueTotal < a.valueTotal) ? b : a));
}

function sortByValue(options: BasketOption[]): BasketOption[] {
  return [...options].sort((a, b) => a.valueTotal - b.valueTotal || a.realTotal - b.realTotal || a.key.localeCompare(b.key));
}

/** Assign each item to the slot where its value cost is lowest. */
function assign(slots: Slot[], itemIds: string[]): Array<{ slot: Slot; itemIds: string[] }> {
  const parts = slots.map((slot) => ({ slot, itemIds: [] as string[] }));
  for (const id of itemIds) {
    let best: { slot: Slot; itemIds: string[] } | undefined;
    for (const part of parts) {
      const line = part.slot.lines.get(id);
      if (!line) continue;
      const bestLine = best?.slot.lines.get(id);
      if (!best || !bestLine || line.valueCost < bestLine.valueCost) best = part;
    }
    best?.itemIds.push(id);
  }
  return parts;
}

export function runBasket(input: EngineInput): BasketResult {
  const { items, products, prices, stores, kinds, context } = input;
  const kindByKey = new Map(kinds.map((k) => [k.kind, k]));
  const modes: BuyMode[] = context.modes ?? ['online', 'in_store'];
  const allowedStores = [...stores]
    .filter((s) => !context.onlyStoreIds || context.onlyStoreIds.includes(s.id))
    .sort((a, b) => a.id.localeCompare(b.id));

  // 1. Choose per item, per store, per mode.
  const slots: Slot[] = [];
  const tips: TipCandidate[] = [];
  for (const store of allowedStores) {
    for (const mode of modes) {
      if (mode === 'online' && !store.online) continue;
      if (mode === 'in_store' && store.inStore !== true) continue;
      const lines = new Map<string, ItemChoice>();
      for (const item of items) {
        if (item.storeId && item.storeId !== store.id) continue; // per-item store constraint [D39]
        const ref = kindByKey.get(item.kind);
        if (!ref) continue;
        const { choice, tip } = chooseForStore(item, ref, store, mode, products, prices, context);
        if (choice) lines.set(item.id, choice);
        if (tip) tips.push(tip);
      }
      if (lines.size > 0) slots.push({ key: slotKey(store.id, mode), store, mode, lines });
    }
  }

  // 2. What exists where.
  const bestElsewhere = new Map<string, number>();
  const storesPerItem = new Map<string, Set<string>>();
  for (const slot of slots) {
    for (const [id, line] of slot.lines) {
      const prev = bestElsewhere.get(id);
      if (prev === undefined || line.valueCost < prev) bestElsewhere.set(id, line.valueCost);
      if (!storesPerItem.has(id)) storesPerItem.set(id, new Set());
      storesPerItem.get(id)?.add(slot.store.id);
    }
  }
  const notFoundItemIds = items.filter((i) => !bestElsewhere.has(i.id)).map((i) => i.id);
  const singleStoreItemIds = items.filter((i) => storesPerItem.get(i.id)?.size === 1).map((i) => i.id);
  const wanted = items.map((i) => i.id).filter((id) => bestElsewhere.has(id));

  // 3. Single-store options.
  const singleOptions = sortByValue(
    slots.map((slot) => buildOption([{ slot, itemIds: wanted.filter((id) => slot.lines.has(id)) }], wanted, bestElsewhere, context)),
  );
  const bestSingle = pickBest(singleOptions);

  // 4. Two-store splits [D32]: every pair of different stores, channels may be mixed.
  const splits: BasketOption[] = [];
  for (let i = 0; i < slots.length; i++) {
    for (let j = i + 1; j < slots.length; j++) {
      const a = slots[i];
      const b = slots[j];
      if (!a || !b || a.store.id === b.store.id) continue;
      const parts = assign([a, b], wanted);
      if (parts.some((p) => p.itemIds.length === 0)) continue;
      splits.push(buildOption(parts, wanted, bestElsewhere, context));
    }
  }

  let bestSplit: BasketOption | null = null;
  let splitNote: BasketResult['splitNote'];
  if (bestSingle) {
    const singleMissing = bestSingle.missingItemIds.length;
    // A split is better if it covers more items, or covers as many for less.
    const better = splits.filter(
      (s) =>
        s.missingItemIds.length < singleMissing ||
        (s.missingItemIds.length === singleMissing && s.valueTotal < bestSingle.valueTotal),
    );
    const notTiny = better.filter((s) => {
      if (s.missingItemIds.length < singleMissing) return true; // completing the list is never "tiny"
      const gain = bestSingle.valueTotal - s.valueTotal;
      const smallerSide = Math.min(...s.parts.map((p) => p.lines.length));
      const minGain = Math.max(CONFIG.tinySplitMinGain, CONFIG.tinySplitMinGainShare * bestSingle.valueTotal);
      return !(smallerSide <= CONFIG.tinySplitMaxItems && gain < minGain);
    });
    bestSplit = pickBest(notTiny);
    if (!bestSplit) splitNote = better.length > 0 ? 'tiny_split' : 'no_cheaper_split';
  }

  // 5. Three-store split: computed only to decide whether to mention it [D32].
  let threeStoreMention: BasketOption | null = null;
  const bestTwoValue = Math.min(bestSingle?.valueTotal ?? Infinity, bestSplit?.valueTotal ?? Infinity);
  if (Number.isFinite(bestTwoValue)) {
    const triples: BasketOption[] = [];
    for (let i = 0; i < slots.length; i++) {
      for (let j = i + 1; j < slots.length; j++) {
        for (let k = j + 1; k < slots.length; k++) {
          const trio = [slots[i], slots[j], slots[k]].filter((s): s is Slot => s !== undefined);
          if (new Set(trio.map((s) => s.store.id)).size < 3) continue;
          const parts = assign(trio, wanted);
          if (parts.some((p) => p.itemIds.length === 0)) continue;
          triples.push(buildOption(parts, wanted, bestElsewhere, context));
        }
      }
    }
    const bestTriple = pickBest(triples);
    if (bestTriple) {
      const gain = bestTwoValue - bestTriple.valueTotal;
      const needed = Math.max(CONFIG.threeStoreMinGain, CONFIG.threeStoreMinGainShare * bestTwoValue);
      if (gain >= needed) threeStoreMention = bestTriple;
    }
  }

  return {
    notFoundItemIds,
    singleStoreItemIds,
    singleOptions,
    bestSingle,
    bestSplit,
    splitNote,
    threeStoreMention,
    tips,
  };
}
