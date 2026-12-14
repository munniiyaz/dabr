// Group parsed listings from different stores into products [D45].
// A false match (two different products treated as one) is worse than a missed match, so the rules are strict:
// same brand + same kind + same pack size + same pack count, and compatible variant words.

import type { Confidence, ParsedListing } from './parse.ts';

export interface ProductGroup {
  groupId: string;
  brand: string;
  kind: string;
  size: number;
  packCount: number;
  unit: string;
  listings: ParsedListing[];
  /** Weakest link inside the group: what the engine treats as this match's confidence. */
  confidence: Confidence;
}

const RANK: Record<Confidence, number> = { low: 0, medium: 1, high: 2 };
const minConf = (a: Confidence, b: Confidence): Confidence => (RANK[a] <= RANK[b] ? a : b);

/** How well two listings' variant words agree. Arabic and English names can't be compared word-for-word. */
export function descriptorAgreement(a: ParsedListing, b: ParsedListing): 'same' | 'compatible' | 'conflict' | 'unknown' {
  if (a.arabicOnly !== b.arabicOnly) return 'unknown';
  const A = new Set(a.descriptors);
  const B = new Set(b.descriptors);
  if (A.size === B.size && [...A].every((t) => B.has(t))) return 'same';
  const inter = [...A].filter((t) => B.has(t)).length;
  const smaller = Math.min(A.size, B.size);
  // One name just says less ("Fairy Dishwashing Liquid" vs "Fairy Original Dishwashing Liquid").
  // But if the fuller name carries two or more extra words, it is probably a different line of the brand
  // ("Tilda Pure Basmati" vs "Tilda Mezze Extra Long Basmati"): don't match [D45].
  const extra = Math.max(A.size, B.size) - inter;
  if (inter === smaller && extra <= 1) return 'compatible';
  return 'conflict';
}

export function groupKey(p: ParsedListing): string | null {
  if (!p.kind || !p.size || !p.brand || p.confidence === 'low') return null;
  // Loose produce sold by weight is the same product at any weight; the engine compares it per kg.
  if (isByWeight(p)) return `${p.brand}|${p.kind}|perkg|1`;
  return `${p.brand}|${p.kind}|${p.size.size}|${p.size.packCount}`;
}

/** Loose produce priced by weight (per kg, or an approximate-weight tray). */
export function isByWeight(p: ParsedListing): boolean {
  return !!p.kind?.startsWith('produce.') && p.unit === 'g' && !!p.size && (p.size.perKg === true || p.size.packCount === 1);
}

/** Pair confidence for two listings that share a group key. Null = not the same product. */
export function pairConfidence(a: ParsedListing, b: ParsedListing): Confidence | null {
  const agree = descriptorAgreement(a, b);
  if (agree === 'conflict') return null;
  let c = minConf(a.confidence, b.confidence);
  if (agree !== 'same') c = minConf(c, 'medium');
  return c;
}

export function groupListings(parsed: ParsedListing[]): { groups: ProductGroup[]; ungrouped: ParsedListing[] } {
  const byKey = new Map<string, ParsedListing[]>();
  const ungrouped: ParsedListing[] = [];
  for (const p of parsed) {
    const k = groupKey(p);
    if (!k) {
      ungrouped.push(p);
      continue;
    }
    if (!byKey.has(k)) byKey.set(k, []);
    byKey.get(k)?.push(p);
  }

  const groups: ProductGroup[] = [];
  for (const [key, list] of byKey) {
    // Greedy clustering inside a key: join the first cluster every member agrees with.
    const clusters: { members: ParsedListing[]; conf: Confidence }[] = [];
    for (const p of list) {
      const fits = clusters
        .map((c) => ({ c, confs: c.members.map((m) => pairConfidence(m, p)) }))
        .filter((x) => x.confs.every((y) => y !== null));
      // One product per store per group; a second listing from the same store is a different product.
      const open = fits.filter((x) => !x.c.members.some((m) => m.storeId === p.storeId));
      // If two different products from the same other store both fit, the listing is ambiguous: keep it on its own [D45].
      const seen = new Map<string, number>();
      for (const x of fits) for (const st of new Set(x.c.members.map((m) => m.storeId))) if (st !== p.storeId) seen.set(st, (seen.get(st) ?? 0) + 1);
      const ambiguous = [...seen.values()].some((v) => v > 1);
      // Loose produce: a store can sell the same produce in several packs (tray, 1kg bag); they belong together,
      // and the engine picks the best per-kg price. Join only on identical variant words.
      const byWeight = isByWeight(p);
      const target = byWeight
        ? fits.find((x) => x.c.members.every((m) => descriptorAgreement(m, p) === 'same'))
        : !ambiguous
          ? open[0]
          : undefined;
      if (target) {
        target.c.members.push(p);
        target.c.conf = target.confs.reduce<Confidence>((acc, x) => minConf(acc, x ?? 'low'), target.c.conf);
      } else clusters.push({ members: [p], conf: p.confidence });
    }
    const [brand = '', kind = '', sizeKey = '0', packCount = '1'] = key.split('|');
    const size = sizeKey === 'perkg' ? 1000 : Number(sizeKey);
    clusters.forEach((c, i) =>
      groups.push({
        groupId: `${key}#${i}`,
        brand,
        kind,
        size,
        packCount: Number(packCount),
        unit: c.members[0]?.size?.unit ?? '',
        listings: c.members,
        confidence: c.conf,
      }),
    );
  }
  return { groups, ungrouped };
}
