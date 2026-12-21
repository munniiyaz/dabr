// The number check [D46]: every number in a reply must come from the engine's facts (or the user's own message).
// A reply that fails is regenerated; if it keeps failing, a plain template reply is used instead.

const ARABIC_INDIC = '٠١٢٣٤٥٦٧٨٩';
const PERSIAN = '۰۱۲۳۴۵۶۷۸۹';

/** Arabic-Indic and Persian digits → 0–9; Arabic decimal and thousands separators → "." and nothing. */
export function toWesternDigits(text: string): string {
  let out = '';
  for (const ch of text) {
    const a = ARABIC_INDIC.indexOf(ch);
    const p = PERSIAN.indexOf(ch);
    if (a >= 0) out += String(a);
    else if (p >= 0) out += String(p);
    else if (ch === '٫') out += '.';
    else if (ch === '٬') out += '';
    else out += ch;
  }
  return out;
}

/** "12.50" → "12.5", "180.00" → "180", "1,250" → "1250". */
export function canonicalNumber(raw: string): string {
  const n = Number(raw.replace(/,/g, ''));
  if (!Number.isFinite(n)) return raw;
  return String(Math.round(n * 1000) / 1000);
}

/** All numbers written in a text, canonicalized. Times like "5:30" count as two numbers. */
export function extractNumbers(text: string): string[] {
  const t = toWesternDigits(text);
  const found = t.match(/\d{1,3}(?:,\d{3})+(?:\.\d+)?|\d+(?:\.\d+)?/g) ?? [];
  return found.map(canonicalNumber);
}

export interface NumberCheck {
  ok: boolean;
  /** Numbers in the reply that no fact supports. */
  unsupported: string[];
}

export function checkNumbers(reply: string, allowedSources: string[]): NumberCheck {
  const allowed = new Set(allowedSources.flatMap(extractNumbers));
  const unsupported = [...new Set(extractNumbers(reply).filter((n) => !allowed.has(n)))];
  return { ok: unsupported.length === 0, unsupported };
}
