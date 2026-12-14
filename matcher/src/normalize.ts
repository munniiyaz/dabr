// Text normalization for messy Arabic/English listing names.

const AR_INDIC = '٠١٢٣٤٥٦٧٨٩';
const FA_INDIC = '۰۱۲۳۴۵۶۷۸۹';

/** Arabic-Indic digits → Western digits; Arabic decimal comma → dot. */
export function westernDigits(s: string): string {
  return s
    .replace(/[٠-٩]/g, (d) => String(AR_INDIC.indexOf(d)))
    .replace(/[۰-۹]/g, (d) => String(FA_INDIC.indexOf(d)))
    .replace(/(\d)[٫,](\d)/g, '$1.$2');
}

/** Normalize Arabic letter variants and remove diacritics/tatweel. */
export function normalizeArabic(s: string): string {
  return s
    .replace(/[ً-ْٰـ]/g, '') // harakat, tatweel
    .replace(/[أإآ]/g, 'ا')
    .replace(/ى/g, 'ي')
    .replace(/ة/g, 'ه');
}

/** Lowercase, unify digits/Arabic, strip punctuation that varies between stores. */
export function normalize(s: string): string {
  return normalizeArabic(westernDigits(s))
    .toLowerCase()
    .replace(/[®™©]/g, '')
    .replace(/[’'`]/g, '')
    .replace(/(\d)\s*[×*]\s*(\d)/g, '$1x$2') // 2*1.5L, 40 × 330ml → 2x1.5l
    .replace(/[()[\],;:!/\\|"]/g, ' ')
    .replace(/-/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export const hasArabic = (s: string): boolean => /[؀-ۿ]/.test(s);

/** Words that carry no identity (sizes, pack words, filler). */
const STOP = new Set([
  'and', 'with', 'the', 'of', 'for', 'in', 'a', 'pack', 'packs', 'pcs', 'pc', 'pieces', 'piece', 'bag', 'tray', 'box',
  'value', 'special', 'offer', 'price', 'promo', 'mega', 'jumbo', 'giant', 'saving', 'super', 'big', 'saver', 'family',
  'approx', 'weight', 'per', 'kg', 'g', 'gm', 'l', 'ml', 'ltr', 'litre', 'litres', 'liter', 'count', 'new', 'fresh',
  'و', 'مع', 'من', 'ال',
]);

/** Content tokens of a normalized string, minus numbers/units/stop words. */
export function tokens(s: string): string[] {
  return normalize(s)
    .split(' ')
    .map((t) => t.replace(/^ال(?=..)/, '')) // Arabic definite article
    .filter((t) => t.length > 1 && !STOP.has(t) && !/\d/.test(t));
}
