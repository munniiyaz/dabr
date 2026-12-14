// Size and pack parsing from messy names [D24, D37].
// Handles: "2L", "1.2 L 1.2L", "2*1.5L", "40 x 330ml", "16+4Rolls", "100Tea Bags", "30Eggs", "٢ لتر", "كيلو", "per kg", "/Kg".

import type { BaseUnit } from './kinds.ts';

export interface ParsedSize {
  /** Size of one pack in base units. */
  size: number;
  /** Packs in the listing (2 for "2*1.5L"). */
  packCount: number;
  unit: BaseUnit;
  /** Price is per kg of a loose item. */
  perKg?: boolean;
  /** Where the size came from. */
  source: 'name' | 'sizeText' | 'perKg' | 'default';
  /** Parsed unit didn't match the kind's unit (e.g. a liquid sold in g). */
  unitMismatch?: boolean;
}

const VOL = /(\d+(?:\.\d+)?)\s*(ml|millilitres?|l|lt|ltr|litres?|liters?|مل|لتر)(?![a-z؀-ۿ])/g;
const MASS = /(\d+(?:\.\d+)?)\s*(g|gm|gms|grams?|kg|kgs|kilo|kilos|جم|جرام|غ|كجم|كغ|كيلو)(?![a-z؀-ۿ])/g;
const MULTI = /(\d+)\s*x\s*(\d+(?:\.\d+)?)\s*(ml|l|ltr|litres?|g|gm|kg|مل|لتر|جم|كجم)?(?![a-z؀-ۿ])/;
const PLUS = /(\d+)\s*\+\s*(\d+)\s*(rolls?|pcs?|pieces|لفات)?/;
const COUNT = /(\d+)\s*(?:tea\s*)?(pcs|pc|pieces|piece|eggs?|count|diapers|daipers|rolls?|bags?|teabags|sachets|حبه|حبات|كيس|اكياس|لفات|لفه)(?![a-z])/;

function toBase(value: number, unit: string): { amount: number; unit: 'ml' | 'g' } {
  if (/^(l|lt|ltr|litres?|liters?|لتر)$/.test(unit)) return { amount: Math.round(value * 1000), unit: 'ml' };
  if (/^(ml|millilitres?|مل)$/.test(unit)) return { amount: Math.round(value), unit: 'ml' };
  if (/^(kg|kgs|kilo|kilos|كجم|كغ|كيلو)$/.test(unit)) return { amount: Math.round(value * 1000), unit: 'g' };
  return { amount: Math.round(value), unit: 'g' };
}

function lastMatch(re: RegExp, s: string): RegExpExecArray | null {
  let m: RegExpExecArray | null;
  let last: RegExpExecArray | null = null;
  re.lastIndex = 0;
  while ((m = re.exec(s)) !== null) last = m;
  return last;
}

/**
 * Parse the size for a listing whose kind is already known.
 * @param name normalized name
 * @param sizeText normalized separate size field (may be empty)
 * @param priceText normalized price text (may carry "/kg")
 */
export function parseSize(name: string, sizeText: string, priceText: string, kindUnit: BaseUnit, byWeightKind: boolean): ParsedSize | null {
  const perKg = /\/\s*kg|per kg/.test(`${priceText} ${sizeText}`);
  if (perKg) return { size: 1000, packCount: 1, unit: 'g', perKg: true, source: 'perKg' };

  for (const [text, source] of [[name, 'name'], [sizeText, 'sizeText']] as const) {
    if (!text) continue;

    if (kindUnit === 'piece' || kindUnit === 'sheet') {
      const plus = PLUS.exec(text);
      if (plus && plus[3]) return { size: Number(plus[1]) + Number(plus[2]), packCount: 1, unit: kindUnit, source };
      const multi = MULTI.exec(text);
      if (multi && !multi[3]) return { size: Number(multi[1]) * Number(multi[2]), packCount: 1, unit: kindUnit, source }; // "5 x 200" sheets
      const count = COUNT.exec(text);
      if (count) return { size: Number(count[1]), packCount: 1, unit: kindUnit, source };
      continue;
    }

    const multi = MULTI.exec(text);
    if (multi && multi[3]) {
      const b = toBase(Number(multi[2]), multi[3]);
      return { size: b.amount, packCount: Number(multi[1]), unit: kindUnit, source, unitMismatch: b.unit !== kindUnit || undefined };
    }
    const re = kindUnit === 'ml' ? VOL : MASS;
    const m = lastMatch(re, text);
    if (m) {
      const b = toBase(Number(m[1]), m[2] ?? '');
      return { size: b.amount, packCount: 1, unit: kindUnit, source };
    }
    // A liquid listed in grams (or the reverse): accept as approximate, flagged.
    const other = lastMatch(kindUnit === 'ml' ? MASS : VOL, text);
    if (other) {
      const b = toBase(Number(other[1]), other[2] ?? '');
      return { size: b.amount, packCount: 1, unit: kindUnit, source, unitMismatch: true };
    }
    // "طماطم كيلو" / "Tomato kg": loose item priced per kg.
    if (byWeightKind && /(^|\s)(kg|kilo|كيلو)(\s|$)/.test(text)) return { size: 1000, packCount: 1, unit: 'g', perKg: true, source };
  }
  return null;
}
