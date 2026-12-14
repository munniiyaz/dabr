export { normalize, westernDigits, normalizeArabic, tokens, hasArabic } from './normalize.ts';
export { findBrand, KNOWN_BRANDS } from './brands.ts';
export { classify, KIND_RULES } from './kinds.ts';
export { parseSize } from './size.ts';
export { parseListing } from './parse.ts';
export { groupListings, pairConfidence, descriptorAgreement, groupKey, isByWeight } from './match.ts';
export type { ParsedListing, RawListingLike, Confidence } from './parse.ts';
export type { ProductGroup } from './match.ts';
