// Generates the SYNTHETIC store listings for the test slice, in the style of each store's website or flyer,
// with deliberate real-world messiness, plus a separate ground-truth file for measuring matching accuracy.
// Every price is invented. Run: node data/test-slice/synthetic/generate.ts

import { writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { CATALOGUE, type TruthProduct } from './catalogue.ts';

const HERE = dirname(fileURLToPath(import.meta.url));
const OUT_LISTINGS = join(HERE, '..', 'listings');
const OUT_TRUTH = join(HERE, '..', 'truth');

const CAPTURED = '2026-12-14T06:00:00Z';
const AGING = '2026-12-11T06:00:00Z';
const FLYER_FROM = '2026-12-10T00:00:00+03:00';
const FLYER_TO = '2026-12-16T23:59:59+03:00';

export interface RawListing {
  listingId: string;
  storeId: string;
  source: 'synthetic';
  synthetic: true;
  channel: 'online' | 'flyer';
  capturedAt: string;
  validFrom?: string;
  validTo?: string;
  category: string;
  /** Name exactly as the store would show it. */
  rawName: string;
  /** Separate size field, when the store shows one. */
  sizeText?: string;
  /** Price as displayed. */
  priceText: string;
  /** Price in halalas for one unit as sold (one pack, or one kg for loose produce). */
  price: number;
  wasPrice?: number;
  offerText?: string;
  /** The displayed price needs a loyalty membership. */
  memberOnly?: boolean;
  /** Extra line shown under the name, e.g. "Approx 6 pieces/Kg". */
  note?: string;
  inStock: boolean;
}

// Deterministic pseudo-random in [0, 1) from a string (FNV-1a).
function rand(key: string): number {
  let h = 2166136261;
  for (let i = 0; i < key.length; i++) {
    h ^= key.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return ((h >>> 0) % 100000) / 100000;
}

/** Invented shelf price: base × store factor ± jitter, rounded like real price tags (.20/.45/.70/.95 or .25/.50/.75/.00). */
function shelfPrice(base: number, factor: number, key: string): number {
  const jitter = 1 + (rand(`${key}:j`) - 0.5) * 0.16;
  const quarters = Math.max(1, Math.round(base * factor * jitter * 4));
  let halalas = quarters * 25;
  if (rand(`${key}:e`) < 0.5) halalas -= 5;
  return halalas;
}

const sar = (h: number): string => (h / 100).toFixed(2);
const trim = (n: number): string => String(Number(n.toFixed(2)));
const AR_DIGITS = '٠١٢٣٤٥٦٧٨٩';
const arNum = (s: string): string => s.replace(/[0-9]/g, (d) => AR_DIGITS[Number(d)] ?? d).replace('.', '٫');

const COUNT_IN_NAME = new Set(['tissues.facial', 'water.bottled', 'diapers.size4', 'toilet_paper']);

function sizeLabel(p: TruthProduct, style: 'carrefour' | 'lulu'): string {
  if (COUNT_IN_NAME.has(p.kind) || p.kind === 'produce.coriander') return '';
  if (p.unit === 'ml') {
    if (p.size >= 1000) return style === 'carrefour' ? `${trim(p.size / 1000)}L` : `${trim(p.size / 1000)} ${p.size > 1000 ? 'Litres' : 'Litre'}`;
    return style === 'carrefour' ? `${p.size}ml` : `${p.size} ml`;
  }
  if (p.unit === 'g') {
    if (p.size >= 1000) return style === 'carrefour' ? `${trim(p.size / 1000)}kg` : `${trim(p.size / 1000)} kg`;
    return style === 'carrefour' ? `${p.size}g` : `${p.size} g`;
  }
  if (p.unit === 'piece') return style === 'carrefour' ? `${p.size} Pieces` : `${p.size} pcs`;
  return '';
}

function category(p: TruthProduct): string {
  const k = p.kind;
  if (k.startsWith('milk') || k.startsWith('laban') || k.startsWith('yoghurt') || k.startsWith('eggs') || k.startsWith('cheese')) return 'Dairy & Eggs';
  if (k.startsWith('produce')) return 'Fruits & Vegetables';
  if (k.startsWith('chicken')) return 'Poultry';
  if (k.startsWith('bread')) return 'Bakery';
  if (k.startsWith('dish') || k.startsWith('laundry')) return 'Home Care';
  if (k.startsWith('tissues') || k.startsWith('toilet')) return 'Paper & Tissues';
  if (k.startsWith('diapers')) return 'Baby';
  if (k.startsWith('water')) return 'Beverages';
  return 'Food Cupboard';
}

const brandPrefix = (p: TruthProduct): string => (p.brand === 'Generic' ? '' : `${p.brand} `);

// ---------- Carrefour-style website listings ----------
function carrefourListings(): { listings: RawListing[]; truth: Record<string, string> } {
  const listings: RawListing[] = [];
  const truth: Record<string, string> = {};
  let n = 0;
  for (const p of CATALOGUE) {
    if (p.onlyAt && p.onlyAt !== 'carrefour') continue;
    if (!p.onlyAt && rand(`cf:skip:${p.id}`) < 0.12) continue; // not every store carries everything
    const id = `carrefour-${String(++n).padStart(3, '0')}`;
    let price = shelfPrice(p.basePrice, 1.0, `cf:${p.id}`);
    let name: string;
    let priceText: string;
    let note: string | undefined;
    if (p.byWeight) {
      name = `${rand(`cf:sel:${p.id}`) < 0.5 ? 'Selected ' : ''}Fresh ${p.nameEn}`;
      priceText = `SAR ${sar(price)}/Kg(Inc. VAT)`;
      note = `Approx ${3 + Math.floor(rand(`cf:pc:${p.id}`) * 6)} pieces/Kg`;
    } else {
      const size = sizeLabel(p, 'carrefour');
      name = `${brandPrefix(p)}${p.nameEn}${size ? ` ${size}` : ''}`;
      if (rand(`cf:typo:${p.id}`) < 0.08) name = name.replace('Fresh ', 'Fresh Fresh '); // real-world duplicate-word typos
      priceText = `SAR ${sar(price)}(Inc. VAT)`;
    }
    const l: RawListing = {
      listingId: id, storeId: 'carrefour', source: 'synthetic', synthetic: true, channel: 'online',
      capturedAt: rand(`cf:age:${p.id}`) < 0.06 ? AGING : CAPTURED,
      category: category(p), rawName: name, priceText, price, note,
      inStock: rand(`cf:oos:${p.id}`) >= 0.05,
    };
    const r = rand(`cf:offer:${p.id}`);
    if (r < 0.1) {
      const was = price;
      price = Math.round((price * 0.75) / 5) * 5;
      Object.assign(l, { price, wasPrice: was, offerText: `25% OFF ends in ${1 + Math.floor(rand(`cf:h:${p.id}`) * 20)}H : ${10 + Math.floor(rand(`cf:m:${p.id}`) * 49)}M`, priceText: l.priceText.replace(sar(was), sar(price)) });
    } else if (r < 0.16) {
      const regular = price;
      price = Math.round((price * 0.85) / 5) * 5;
      Object.assign(l, { price, wasPrice: regular, memberOnly: true, offerText: 'SHARE members price', priceText: l.priceText.replace(sar(regular), sar(price)) });
    }
    if (p.id === 'fine-facial-5x200') l.offerText = `2 for SAR ${sar(Math.round((price * 1.7) / 25) * 25)}`;
    listings.push(l);
    truth[id] = p.id;
  }
  return { listings, truth };
}

// ---------- LuLu-style website listings ----------
function luluListings(): { listings: RawListing[]; truth: Record<string, string> } {
  const listings: RawListing[] = [];
  const truth: Record<string, string> = {};
  let n = 0;
  for (const p of CATALOGUE) {
    if (p.onlyAt && p.onlyAt !== 'lulu') continue;
    if (!p.onlyAt && rand(`lu:skip:${p.id}`) < 0.15) continue;
    const id = `lulu-${String(++n).padStart(3, '0')}`;
    let price = shelfPrice(p.basePrice, 0.94, `lu:${p.id}`);
    let name: string;
    let sizeText: string | undefined;
    if (p.byWeight) {
      name = `${p.nameEn} ${rand(`lu:or:${p.id}`) < 0.5 ? 'Saudi' : 'Imported'}`;
      sizeText = rand(`lu:half:${p.id}`) < 0.3 ? '500 g approx. weight' : 'per kg';
      if (sizeText.startsWith('500')) price = Math.round(price / 2 / 5) * 5; // priced per 500 g pack
    } else {
      const size = sizeLabel(p, 'lulu');
      const style = rand(`lu:size:${p.id}`);
      if (style < 0.15 && size) {
        name = `${brandPrefix(p)}${p.nameEn}`; // size only in a separate field
        sizeText = size;
      } else if (style < 0.22 && size) {
        name = `${brandPrefix(p)}${p.nameEn}`; // size missing entirely (bad listing)
      } else {
        name = `${brandPrefix(p)}${p.nameEn}${size ? ` ${size}` : ''}`;
      }
      if (p.kind.startsWith('rice') && p.size >= 5000 && rand(`lu:vp:${p.id}`) < 0.5) name = name.replace('Rice', 'Rice Value Pack');
    }
    const l: RawListing = {
      listingId: id, storeId: 'lulu', source: 'synthetic', synthetic: true, channel: 'online',
      capturedAt: CAPTURED, category: category(p), rawName: name, sizeText,
      priceText: sar(price), price, inStock: rand(`lu:oos:${p.id}`) >= 0.05,
    };
    if (rand(`lu:offer:${p.id}`) < 0.14) {
      const was = price;
      const pct = [10, 15, 20, 34][Math.floor(rand(`lu:pct:${p.id}`) * 4)] ?? 15;
      price = Math.round((price * (1 - pct / 100)) / 5) * 5;
      Object.assign(l, { price, wasPrice: was, priceText: `${sar(price)}  ${sar(was)}`, offerText: `${pct}% OFF` });
    }
    if (p.id === 'fairy-dish-750ml') l.offerText = 'Buy 2 Get 1 Free';
    listings.push(l);
    truth[id] = p.id;
  }
  return { listings, truth };
}

// ---------- Othaim-style weekly flyer (Arabic, in-store prices) ----------
const FLYER_IDS = [
  'almarai-milk-ff-2l', 'nadec-milk-ff-1l', 'almarai-laban-ff-2l', 'saha-eggs-l-30', 'abukass-basmati-5kg', 'abukass-basmati-10kg',
  'alshaalan-basmati-5kg', 'afia-sunflower-1.5l', 'alarabi-sunflower-1.5l', 'alosra-sugar-5kg', 'goody-spaghetti-450g', 'lipton-yellow-100',
  'rabea-tea-100', 'nova-water-330x40', 'alwatania-chicken-1000g', 'tomato-local-kg', 'potato-kg', 'banana-kg',
  'fairy-dish-750ml', 'tide-powder-3kg', 'fine-toilet-10', 'molfix-s4-62', 'sukkari-dates-1kg',
];

function arSize(p: TruthProduct): string {
  if (p.byWeight) return 'كيلو';
  if (p.unit === 'ml') return p.size >= 1000 ? `${arNum(trim(p.size / 1000))} لتر` : `${arNum(String(p.size))} مل`;
  if (p.unit === 'g') return p.size >= 1000 ? `${arNum(trim(p.size / 1000))} كجم` : `${arNum(String(p.size))} جم`;
  if (p.unit === 'piece' && p.kind.startsWith('eggs')) return `${arNum(String(p.size))} حبة`;
  if (p.unit === 'piece' && p.kind.startsWith('tea')) return `${arNum(String(p.size))} كيس`;
  return '';
}

function othaimFlyer(): { listings: RawListing[]; truth: Record<string, string> } {
  const listings: RawListing[] = [];
  const truth: Record<string, string> = {};
  let n = 0;
  for (const pid of FLYER_IDS) {
    const p = CATALOGUE.find((x) => x.id === pid);
    if (!p) continue;
    const id = `othaim-flyer-${String(++n).padStart(3, '0')}`;
    const price = shelfPrice(p.basePrice, 0.86, `ot:${p.id}`);
    const was = shelfPrice(p.basePrice, 1.02, `ot:was:${p.id}`);
    const size = COUNT_IN_NAME.has(p.kind) ? '' : arSize(p);
    // Some flyer items leave the size out of the text (it's only in the product photo).
    const name = rand(`ot:nosize:${p.id}`) < 0.18 || !size ? p.nameAr : `${p.nameAr} ${size}`;
    const l: RawListing = {
      listingId: id, storeId: 'othaim', source: 'synthetic', synthetic: true, channel: 'flyer',
      capturedAt: CAPTURED, validFrom: FLYER_FROM, validTo: FLYER_TO, category: category(p), rawName: name,
      priceText: `${arNum(sar(price))} ريال`, price, wasPrice: was > price ? was : undefined, inStock: true,
    };
    if (p.id === 'goody-spaghetti-450g') l.offerText = 'اشتر ٢ واحصل على ١ مجاناً';
    if (p.id === 'abukass-basmati-10kg') l.offerText = 'لحاملي بطاقة العثيم';
    if (p.id === 'abukass-basmati-10kg') l.memberOnly = true;
    listings.push(l);
    truth[id] = p.id;
  }
  return { listings, truth };
}

const stores = { carrefour: carrefourListings(), lulu: luluListings(), 'othaim-flyer': othaimFlyer() };
const allTruth: Record<string, string> = {};
for (const [name, { listings, truth }] of Object.entries(stores)) {
  writeFileSync(join(OUT_LISTINGS, `${name}.synthetic.json`), `${JSON.stringify(listings, null, 2)}\n`);
  Object.assign(allTruth, truth);
  console.log(`${name}: ${listings.length} listings`);
}
writeFileSync(
  join(OUT_TRUTH, 'synthetic-truth.json'),
  `${JSON.stringify({ note: 'Ground truth for synthetic listings: listingId -> canonical product id. Do not show to the matcher.', products: CATALOGUE, listingToProduct: allTruth }, null, 2)}\n`,
);
console.log(`truth: ${Object.keys(allTruth).length} listings, ${CATALOGUE.length} products`);
