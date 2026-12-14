// Converts the raw Danube capture (danube-2026-12-14.txt) into listings/danube.json.
// The capture was taken from danube.sa in a normal browser on 2026-12-14 (delivery location: Al Malqa, Riyadh).
// Each line: category | name | current price | original price | … | tags | product path [| Out of Stock]
// Run: node data/test-slice/raw/convert-danube.ts

import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const CAPTURED_AT = '2026-12-14T14:30:00+03:00';

interface DanubeListing {
  listingId: string;
  storeId: 'danube';
  source: 'danube.sa';
  synthetic: false;
  channel: 'online';
  capturedAt: string;
  /** Which Danube page it came from (department or search). */
  category: string;
  rawName: string;
  priceText: string;
  price: number;
  wasPrice?: number;
  /** Danube's shelf-life tag, e.g. "2+ DAYS". */
  note?: string;
  url: string;
  inStock: boolean;
}

const toHalalas = (s: string): number => Math.round(Number(s.replace(/[^0-9.]/g, '')) * 100);

const lines = readFileSync(join(HERE, 'danube-2026-12-14.txt'), 'utf8').split('\n').filter((l) => l.trim());
const listings: DanubeListing[] = lines.map((line, i) => {
  const f = line.split('|').map((x) => x.trim());
  const [category = '', rawName = '', current = '', original = ''] = f;
  const tokens = f.slice(4).filter(Boolean);
  const outOfStock = tokens.includes('Out of Stock');
  const tag = tokens.find((t) => /days/i.test(t));
  const path = tokens.find((t) => t !== tag && t !== 'Out of Stock') ?? '';
  const l: DanubeListing = {
    listingId: `danube-${String(i + 1).padStart(3, '0')}`,
    storeId: 'danube',
    source: 'danube.sa',
    synthetic: false,
    channel: 'online',
    capturedAt: CAPTURED_AT,
    category,
    rawName,
    priceText: original ? `${current} ${original}` : current,
    price: toHalalas(current),
    url: `https://danube.sa/en/products/${path}`,
    inStock: !outOfStock,
  };
  if (original) l.wasPrice = toHalalas(original);
  if (tag) l.note = tag;
  return l;
});

writeFileSync(join(HERE, '..', 'listings', 'danube.json'), `${JSON.stringify(listings, null, 2)}\n`);
const byCat = listings.reduce<Record<string, number>>((acc, l) => ((acc[l.category] = (acc[l.category] ?? 0) + 1), acc), {});
console.log(`danube: ${listings.length} listings`, byCat);
console.log(`on offer: ${listings.filter((l) => l.wasPrice).length}, out of stock: ${listings.filter((l) => !l.inStock).length}`);
