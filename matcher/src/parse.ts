// Parse one raw store listing into structured fields with a confidence [D45].

import { findBrand } from './brands.ts';
import { classify, type BaseUnit } from './kinds.ts';
import { hasArabic, normalize, tokens } from './normalize.ts';
import { parseSize, type ParsedSize } from './size.ts';

export interface RawListingLike {
  listingId: string;
  storeId: string;
  rawName: string;
  sizeText?: string;
  priceText?: string;
  price: number;
  channel?: string;
  inStock?: boolean;
}

export type Confidence = 'high' | 'medium' | 'low';

export interface ParsedListing {
  listingId: string;
  storeId: string;
  rawName: string;
  brand: string | null;
  kind: string | null;
  unit: BaseUnit | null;
  size: ParsedSize | null;
  /** Words that distinguish variants (scent, grade, type…), language-specific. */
  descriptors: string[];
  arabicOnly: boolean;
  confidence: Confidence;
  issues: string[];
}

/** Words that name the kind itself; they don't distinguish one product from another. */
const KIND_WORDS = new Set([
  'milk', 'laban', 'yoghurt', 'yogurt', 'full', 'fat', 'cream', 'low', 'skimmed', 'eggs', 'egg', 'rice', 'grain', 'sugar',
  'oil', 'pure', 'tea', 'bags', 'teabags', 'water', 'drinking', 'bottled', 'bread', 'sliced', 'chicken', 'whole', 'poultry',
  'dishwashing', 'dish', 'washing', 'liquid', 'soap', 'laundry', 'detergent', 'powder', 'toilet', 'paper', 'tissue', 'tissues',
  'rolls', 'roll', 'diapers', 'daipers', 'baby', 'size', 'facial', 'spaghetti', 'dates', 'kg',
  'حليب', 'طازج', 'كامل', 'الدسم', 'دسم', 'لبن', 'زبادي', 'بيض', 'ارز', 'سكر', 'زيت', 'شاي', 'اكياس', 'مياه', 'خبز', 'دجاج',
  'سائل', 'غسيل', 'الصحون', 'صحون', 'مسحوق', 'مناديل', 'حفاضات', 'مقاس', 'كيلو', 'حبه', 'لتر', 'لفات',
]);
/** Pack and promotion wording: says how it's sold, not what it is. */
const PACK_WORDS = new Set([
  'pack', 'box', 'bag', 'tray', 'cup', 'giant', 'jumbo', 'mega', 'value', 'saver', 'saving', 'super', 'special', 'offer', 'price',
  'family', 'economy', 'promo', 'bonus', 'free', 'pc', 'pcs', 'piece', 'count', 'litre', 'litres', 'liter', 'ltr', 'ml', 'g', 'gm',
  'عرض', 'عبوه', 'حجم', 'عائلي', 'توفير',
]);
/** Origin and selling words don't change produce identity [D37]. */
/** Produce nouns are dropped only for produce kinds; elsewhere "lemon" or "apple" is a scent or flavour. */
const PRODUCE_NOUNS = /^(tomato|tomatoes|onion|onions|potato|potatoe|potatoes|cucumber|cucumbers|banana|bananas|apple|apples|coriander|carrot|carrots|lemon|lemons)$/;
const PRODUCE_IGNORE = new Set(['local', 'imported', 'saudi', 'baladi', 'holland', 'american', 'usa', 'italy', 'australia', 'egypt', 'selected', 'big', 'small', 'fresh', 'طازج']);

export function parseListing(l: RawListingLike): ParsedListing {
  const issues: string[] = [];
  const n = normalize(l.rawName);
  const sizeText = normalize(l.sizeText ?? '');
  // Keep "/Kg" intact: normalize() would strip the slash.
  const priceText = (l.priceText ?? '').toLowerCase();
  const arabicOnly = hasArabic(l.rawName) && !/[a-z]/i.test(l.rawName);

  const cls = classify(n);
  const brandHit = findBrand(n);
  const isProduce = cls?.kind.startsWith('produce.') ?? false;
  // Loose produce and dates are usually sold without a brand; the variety is what identifies them [D37].
  const brand = brandHit?.brand ?? (isProduce || cls?.kind === 'dates.sukkari' ? 'generic' : null);

  const size = cls ? parseSize(n, sizeText, priceText, cls.unit, isProduce) : null;
  let finalSize = size;
  if (cls && !size && (cls.kind === 'produce.coriander' || cls.kind === 'produce.mint' || cls.kind === 'bread.samoli')) {
    finalSize = { size: 1, packCount: 1, unit: cls.unit, source: 'default' };
  }

  if (!cls) issues.push('kind_unknown');
  if (!brand) issues.push('brand_unknown');
  if (cls && !finalSize) issues.push('size_missing');
  if (finalSize?.source === 'sizeText') issues.push('size_from_separate_field');
  if (finalSize?.source === 'default') issues.push('size_assumed');
  if (finalSize?.unitMismatch) issues.push('unit_mismatch');
  if (arabicOnly) issues.push('arabic_only');

  const brandWords = new Set((brandHit?.alias ?? '').split(' '));
  let descriptors = tokens(l.rawName).filter((t) => !brandWords.has(t) && !KIND_WORDS.has(t) && !PACK_WORDS.has(t));
  if (isProduce) descriptors = descriptors.filter((t) => !PRODUCE_IGNORE.has(t) && !PRODUCE_NOUNS.test(t));
  descriptors = [...new Set(descriptors)].sort();

  let confidence: Confidence = 'high';
  if (!cls || !finalSize || !brand) confidence = 'low';
  else if (issues.some((i) => ['size_from_separate_field', 'size_assumed', 'unit_mismatch', 'arabic_only'].includes(i))) confidence = 'medium';

  return {
    listingId: l.listingId,
    storeId: l.storeId,
    rawName: l.rawName,
    brand,
    kind: cls?.kind ?? null,
    unit: cls?.unit ?? null,
    size: finalSize,
    descriptors,
    arabicOnly,
    confidence,
    issues,
  };
}
