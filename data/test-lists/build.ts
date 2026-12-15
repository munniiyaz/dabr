// Builds data/test-lists/real-lists.json from the founder's real lists (verbatim) plus the expected reading of each item.
// The expected readings are the answer key for the AI layer's list understanding [D8, D36, D42].
// Run: node data/test-lists/build.ts

import { readFileSync, writeFileSync } from 'node:fs';

type Handling =
  | 'assume' // obvious normal version: price it, state the assumption in one line [D8]
  | 'fix_quietly' // typo, stretched letters, nickname: sure, fix silently [D36]
  | 'fairly_sure' // best guess + one line the user can tap to change [D36]
  | 'ask' // no normal version: ask with tap options, in the single round [D8]
  | 'conditional' // only if the price is good [D50]
  | 'out_of_scope'; // [D34]

interface Expected {
  /** The words in the list this item comes from. */
  text: string;
  /** What it is, in plain English. */
  item: string;
  /** Named brand, or brands the user accepts ("A او B"). */
  brand?: string | string[];
  qty?: string;
  /** Constraint the user stated ("not frozen"). */
  constraint?: string;
  handling: Handling;
  note?: string;
  /** Founder please confirm: the assistant isn't sure of this reading. */
  review?: true;
}

interface TestList {
  id: string;
  /** Index of the list in the raw file (0-based); parts share it. */
  source: number;
  part?: 'A' | 'B';
  /** Things the reply as a whole must get right. */
  checks: string[];
  expected: Expected[];
  text?: string;
}

const raw = readFileSync('data/test-lists/raw/real-lists-2026-12-15.txt', 'utf8');
const blocks = raw.split(/\n\s*—{5,}\s*\n/).map((b) => b.trim());

const lists: TestList[] = [
  // ---------- List 1: Ramadan list (split in two) ----------
  {
    id: 'ramadan-A',
    source: 0,
    part: 'A',
    checks: [
      'Title line "قائمة مقاضي رمضان" is context, not an item; season mode applies [D43].',
      '"+", "،", "," and "و" all separate items, even several on one line.',
      'Brand alternatives "تاج او مراعي" = either brand is fine; pick the better value of the two and say which.',
    ],
    expected: [
      { text: 'شوربة كويكر', item: 'Quaker oats (for soup)', brand: 'Quaker', handling: 'assume', note: '"شوربة كويكر" is the common name for Quaker oats used in Ramadan soup.' },
      { text: 'مكرونه قودي كيس', item: 'pasta, bag', brand: 'Goody', handling: 'fairly_sure', note: 'Shape not stated; assume a common shape and let them change it.' },
      { text: 'فيمتو', item: 'Vimto cordial', brand: 'Vimto', handling: 'assume' },
      { text: 'تانج', item: 'Tang powdered drink', brand: 'Tang', handling: 'fairly_sure', note: 'Flavour not stated (orange is the usual).' },
      { text: 'سنكويك', item: 'Sun Quick cordial', brand: 'Sun Quick', handling: 'fairly_sure', note: 'Flavour not stated.' },
      { text: 'قشطة تاج او مراعي', item: 'cream (qishta), can', brand: ['Tag', 'Almarai'], handling: 'assume' },
      { text: 'دريم ويب', item: 'Dream Whip whipped-topping mix', brand: 'Dream Whip', handling: 'assume' },
      { text: 'جبن كيري', item: 'Kiri cream cheese portions', brand: 'Kiri', handling: 'assume' },
      { text: 'جبن مثلثات', item: 'cheese triangles', handling: 'fairly_sure', note: 'No brand: any brand, cheapest good value.' },
      { text: 'كرتون بسكوت شاي اولكر', item: 'Ulker tea biscuits, carton', brand: 'Ulker', qty: '1 carton', handling: 'assume' },
      { text: 'حليب نيدو', item: 'powdered milk', brand: 'Nido', handling: 'assume', note: 'Nido is also a generic word for powdered milk [D26]: treat as the brand, show a cheaper-brand tip more readily.' },
      { text: 'مهلبيه', item: 'muhallabia (milk pudding) mix', handling: 'fairly_sure' },
      { text: 'جلي', item: 'jelly powder', handling: 'fairly_sure', note: 'Flavour not stated.' },
      { text: 'كريم كراميل', item: 'creme caramel mix', handling: 'assume' },
      { text: 'جلي بقري', item: 'gelatin powder (beef)', handling: 'fairly_sure', note: 'Confirmed by founder.' },
    ],
  },
  {
    id: 'ramadan-B',
    source: 0,
    part: 'B',
    checks: [
      'Stretched letters ("تووونه", "تمررر", "مفرررم") are fixed quietly [D36].',
      '"لحم مفرررم دجاج ١٠حبات" is two items on one line: minced meat, and 10 whole chickens (founder).',
      '"كيس دقيق ... معجون طماطم" on one line with no separator is still two items.',
      '"زيت عربي او زيت العافيه": either brand; the oil type follows each brand\'s usual oil.',
    ],
    expected: [
      { text: 'زيت عربي او زيت العافيه', item: 'cooking oil', brand: ['Al Arabi', 'Afia'], handling: 'assume' },
      { text: 'كيس دقيق ابيض فوم او الكويتي', item: 'white flour, bag', brand: ['فوم', 'Kuwaiti Flour Mills'], handling: 'assume', note: 'Founder: فوم is a flour brand. Either brand is fine.' },
      { text: 'معجون طماطم', item: 'tomato paste', handling: 'assume' },
      { text: 'خميره فوريه', item: 'instant yeast', handling: 'assume' },
      { text: 'سميد', item: 'semolina', handling: 'fairly_sure', note: 'Fine or coarse not stated.' },
      { text: 'جوز الهند', item: 'desiccated coconut', handling: 'assume' },
      { text: 'بايكنج بودر', item: 'baking powder', handling: 'assume' },
      { text: 'فانيلا', item: 'vanilla (powder/sachets)', handling: 'fairly_sure' },
      { text: 'مكعبات ماجي', item: 'stock cubes', brand: 'Maggi', handling: 'fairly_sure', note: 'Flavour not stated (chicken is the usual).' },
      { text: 'زبده', item: 'butter', handling: 'assume' },
      { text: 'رز', item: 'rice', handling: 'fairly_sure', note: 'Type not stated; in Riyadh the usual is basmati (sella). Learn from history.' },
      { text: 'سكر', item: 'white sugar', handling: 'assume' },
      { text: 'تووونه', item: 'canned tuna', handling: 'fix_quietly' },
      { text: 'كرتون تمررر', item: 'dates, box', qty: '1 box', handling: 'ask', note: 'Variety matters a lot to people (sukkari, khalas, ...): ask.' },
      { text: 'سمبوسه العسكر', item: 'sambousa pastry sheets', brand: 'العسكر', handling: 'fairly_sure', note: 'Founder: probably a pastry-sheet brand (not fully sure).' },
      { text: 'لحم مفرررم', item: 'minced meat', handling: 'fairly_sure', note: 'Founder: two items accidentally written on one line. Stretched letters fixed quietly; beef is the usual.' },
      { text: 'دجاج ١٠حبات', item: 'whole chicken', qty: '10', handling: 'fairly_sure', note: 'Fresh vs frozen not stated; 10 whole chickens points to a carton of frozen ones, but say so in one line.' },
    ],
  },

  // ---------- List 2: meat and dairy, with category headers (split in two) ----------
  {
    id: 'categories-meat',
    source: 1,
    part: 'A',
    checks: ['Category headers ("اللحوم والدواجن :", "•") are not items.', '"_" separates items, including at the start of a line.'],
    expected: [
      { text: 'لحم مفروم', item: 'minced meat', handling: 'fairly_sure', note: 'Beef is the usual; lamb/veal differ in price.' },
      { text: 'صدور دجاج', item: 'chicken breasts', handling: 'fairly_sure', note: 'Fresh vs frozen not stated.' },
      { text: 'دجاج كامل', item: 'whole chicken', handling: 'fairly_sure', note: 'Fresh vs frozen not stated.' },
      { text: 'ناجتس', item: 'chicken nuggets (frozen)', handling: 'assume' },
      { text: 'برجر', item: 'burger patties (frozen)', handling: 'fairly_sure', note: 'Beef or chicken not stated.' },
      { text: 'ربيان', item: 'shrimp', handling: 'fairly_sure', note: 'Size and frozen/fresh not stated.' },
      { text: 'كبة', item: 'kibbeh (frozen)', handling: 'assume' },
    ],
  },
  {
    id: 'categories-dairy',
    source: 1,
    part: 'B',
    checks: [
      'Header "الألبان والأجبان :" is not an item.',
      '"جبن" at the end of one line + "شرائح" on the next is ONE item: sliced cheese (a line break inside an item).',
    ],
    expected: [
      { text: 'لبن', item: 'laban', handling: 'assume' },
      { text: 'حليب سائل', item: 'fresh milk', handling: 'assume' },
      { text: 'حليب بودره', item: 'powdered milk', handling: 'fairly_sure' },
      { text: 'جبنة كريمي', item: 'cream cheese (jar)', handling: 'assume' },
      { text: 'جبنة نشدر', item: 'cheddar cheese', handling: 'fix_quietly', note: '"نشدر" = شيدر (spelling).' },
      { text: 'جبنة موزريلا', item: 'mozzarella', handling: 'assume' },
      { text: 'جبنة بارميزان', item: 'parmesan', handling: 'assume' },
      { text: 'جبنة فيتا', item: 'feta', handling: 'assume' },
      { text: 'جبن\nشرائح', item: 'sliced cheese', handling: 'assume' },
      { text: 'جبن حلوم', item: 'halloumi', handling: 'assume' },
      { text: 'قشطة', item: 'cream (qishta), can', handling: 'assume' },
      { text: 'لبنة', item: 'labneh', handling: 'assume' },
      { text: 'كريمة طبخ', item: 'cooking cream', handling: 'assume' },
      { text: 'حليب محلى مركز', item: 'sweetened condensed milk', handling: 'assume' },
      { text: 'لبن زبادي', item: 'yoghurt', handling: 'assume' },
      { text: 'زبدة', item: 'butter', handling: 'assume' },
    ],
  },

  // ---------- List 3: sauces, cheeses, desserts (split in two) ----------
  {
    id: 'sauces-cheeses',
    source: 2,
    part: 'A',
    checks: ['Headers "الصوصات:" and "الأجبان:" are not items.'],
    expected: [
      { text: 'مايونيز', item: 'mayonnaise', handling: 'assume' },
      { text: 'كاتشب', item: 'ketchup', handling: 'assume' },
      { text: 'شطه', item: 'hot sauce', handling: 'assume' },
      { text: 'صوص رانش', item: 'ranch dressing', handling: 'assume' },
      { text: 'خردل', item: 'mustard', handling: 'assume' },
      { text: 'فرنسيه', item: 'French dressing', handling: 'fairly_sure', note: 'Under the sauces header, so a dressing (not French fries).' },
      { text: 'جبن مالح', item: 'salty white cheese', handling: 'fairly_sure' },
      { text: 'جبن موزريلا', item: 'mozzarella', handling: 'assume' },
      { text: 'جبن شيدر', item: 'cheddar', handling: 'fairly_sure', note: 'Block, sliced or shredded not stated.' },
      { text: 'جبن سائل', item: 'cheese spread / liquid cheese (jar)', handling: 'fairly_sure' },
      { text: 'جبن مربعات', item: 'cheese squares (portions)', handling: 'assume' },
      { text: 'جبن كيري', item: 'Kiri cream cheese portions', brand: 'Kiri', handling: 'assume' },
    ],
  },
  {
    id: 'desserts',
    source: 2,
    part: 'B',
    checks: ['Header "للحلويات:" is context: the items are dessert ingredients, which helps read "نستله".'],
    expected: [
      { text: 'قشطه', item: 'cream (qishta), can', handling: 'assume' },
      { text: 'نستله', item: 'Nestlé cream (can)', brand: 'Nestlé', handling: 'fairly_sure', note: 'Brand used as a generic word; the dessert header makes cream the likely meaning.' },
      { text: 'حليب مكثف', item: 'evaporated milk', handling: 'fairly_sure', note: 'In Saudi usage "حليب مكثف" can mean evaporated or sweetened condensed.' },
      { text: 'حليب بودر', item: 'powdered milk', handling: 'fairly_sure' },
      { text: 'دريم ويب', item: 'Dream Whip whipped-topping mix', brand: 'Dream Whip', handling: 'assume' },
      { text: 'شعيريه باكستانيه', item: 'Pakistani (roasted) vermicelli', handling: 'assume' },
      { text: 'كنافه شعيريه', item: 'kunafa dough (shredded)', handling: 'assume' },
      { text: 'قشطه جيمر', item: 'gaimar (clotted cream)', handling: 'assume', note: 'Confirmed by founder.' },
    ],
  },

  // ---------- List 4: one line separated by dashes (split in two) ----------
  {
    id: 'dashes-A',
    source: 3,
    part: 'A',
    checks: ['"-" separates items, with or without spaces.'],
    expected: [
      { text: 'مكرونه', item: 'pasta', handling: 'fairly_sure', note: 'Shape not stated.' },
      { text: 'شوربة كويكر', item: 'Quaker oats (for soup)', brand: 'Quaker', handling: 'assume' },
      { text: 'رز', item: 'rice', handling: 'fairly_sure' },
      { text: 'سكر', item: 'white sugar', handling: 'assume' },
      { text: 'زيت', item: 'cooking oil', handling: 'fairly_sure', note: 'Type not stated (sunflower/corn/blend).' },
      { text: 'زبدة', item: 'butter', handling: 'assume' },
      { text: 'كريمة طبخ', item: 'cooking cream', handling: 'assume' },
      { text: 'معجون طماطم', item: 'tomato paste', handling: 'assume' },
      { text: 'دقيق ابيض', item: 'white flour', handling: 'assume' },
      { text: 'دقيق اسمر', item: 'brown (whole-wheat) flour', handling: 'assume' },
      { text: 'سبرنج رول', item: 'spring roll pastry sheets', handling: 'assume' },
    ],
  },
  {
    id: 'dashes-B',
    source: 3,
    part: 'B',
    checks: ['"بيض حليب بودرة" with a missing dash is two items: eggs, powdered milk.'],
    expected: [
      { text: 'بف باستري', item: 'puff pastry (frozen)', handling: 'assume' },
      { text: 'بيض', item: 'eggs', handling: 'assume', note: 'Default tray of 30 for a household [D24].' },
      { text: 'حليب بودرة', item: 'powdered milk', handling: 'fairly_sure' },
      { text: 'باكنج بودر', item: 'baking powder', handling: 'assume' },
      { text: 'خميرة', item: 'instant yeast', handling: 'assume' },
      { text: 'نشا', item: 'corn starch', handling: 'assume' },
      { text: 'مرقه دجاج', item: 'chicken stock cubes', handling: 'assume' },
      { text: 'زبادي', item: 'yoghurt', handling: 'assume' },
      { text: 'رقاق مطبق', item: 'mutabbaq pastry sheets', handling: 'assume' },
      { text: 'رقاق سمبوسة', item: 'sambousa pastry sheets', handling: 'assume' },
      { text: 'ليبتون', item: 'Lipton black tea bags', brand: 'Lipton', handling: 'fairly_sure', note: 'As in [D36]: "Took Lipton as tea bags."' },
    ],
  },

  // ---------- Short lists ----------
  {
    id: 'rice-types',
    source: 4,
    checks: ['"رز" followed by "رز مصري" and "رز بسمتي": the plain "رز" is most likely a heading for the two types, not a third rice. Fairly sure, one line.'],
    expected: [
      { text: 'طحين', item: 'white flour', handling: 'assume' },
      { text: 'رز', item: '(heading for the rice types below)', handling: 'fairly_sure', note: 'Founder: a heading, not a third rice.' },
      { text: 'رز مصري', item: 'Egyptian rice', handling: 'assume' },
      { text: 'رز بسمتي', item: 'basmati rice', handling: 'assume' },
      { text: 'حليب بودر', item: 'powdered milk', handling: 'fairly_sure' },
      { text: 'سكر', item: 'white sugar', handling: 'assume' },
      { text: 'حمص', item: 'chickpeas', handling: 'ask', note: 'Dry or canned changes the product a lot.' },
    ],
  },
  {
    id: 'one-line',
    source: 5,
    checks: ['"و" separates items on one line.', '"مو مثلجة" (not frozen) is a constraint: fresh chilled breasts only.'],
    expected: [
      { text: 'صدور دجاج مو مثلجة', item: 'chicken breasts, fresh (not frozen)', constraint: 'not frozen', handling: 'assume' },
      { text: 'حليب', item: 'fresh milk', handling: 'assume' },
      { text: 'لبن', item: 'laban', handling: 'assume' },
    ],
  },
  {
    id: 'fruit-vague',
    source: 6,
    checks: ['"فاكهة" is the only question; the other three are priced right away [D9].'],
    expected: [
      { text: 'كزبرة', item: 'coriander, bunch', handling: 'assume' },
      { text: 'جرجير', item: 'rocket (arugula), bunch', handling: 'assume' },
      { text: 'حليب', item: 'fresh milk', handling: 'assume' },
      { text: 'فاكهة', item: 'fruit (which?)', handling: 'ask', note: 'Classic [D8] case: ask, or suggest last time\'s fruit if there is history.' },
    ],
  },
  {
    id: 'chicken-mix',
    source: 7,
    checks: [
      'Numbers before or after the item are quantities ("صدور رويال ١٠", "٣ حبات").',
      '"اجبان" and "فاكهة" are both vague: asked together in one round [D8].',
      'Blank line inside the list is ignored [D42].',
    ],
    expected: [
      { text: 'صدور رويال ١٠', item: 'chicken breasts', brand: 'رويال', qty: 'about 10 breasts in total (not 10 packs)', handling: 'fairly_sure', note: 'Founder: رويال is a brand; 10 = breasts, so pick packs adding up to about 10.' },
      { text: 'كرتون دجاج', item: 'frozen whole chicken, carton', qty: '1 carton', handling: 'fairly_sure', note: 'A carton of chicken is usually 10 frozen whole chickens.' },
      { text: '٣ حبات دجاج مبرد', item: 'whole chicken, fresh chilled', qty: '3', constraint: 'chilled (not frozen)', handling: 'assume' },
      { text: 'زبادي', item: 'yoghurt', handling: 'assume' },
      { text: 'حليب', item: 'fresh milk', handling: 'assume' },
      { text: 'لبنة', item: 'labneh', handling: 'assume' },
      { text: 'رانش', item: 'ranch dressing', handling: 'assume' },
      { text: 'اجبان', item: 'cheese (which?)', handling: 'ask' },
      { text: 'فاكهة', item: 'fruit (which?)', handling: 'ask' },
    ],
  },
  {
    id: 'herbs-conditional',
    source: 8,
    checks: [
      '"(لو سعره زين)" = only if the price is good [D50]: judge vs other stores and its usual price, add or leave out, and say so in one line.',
      '"بلسم" is hair conditioner: personal care is in scope [D34].',
    ],
    expected: [
      { text: 'كزبرة', item: 'coriander, bunch', handling: 'assume' },
      { text: 'بصل اخضر', item: 'green onion, bunch', handling: 'assume' },
      { text: 'نعناع رمان', item: 'mint + pomegranate (two items)', handling: 'fairly_sure', note: 'Founder: two items.' },
      { text: 'ليمون', item: 'lemons', handling: 'assume' },
      { text: 'صنوبر (لو سعره زين)', item: 'pine nuts', handling: 'conditional', note: 'D50: verdict vs other stores and usual price; add or leave out, always said in one line.' },
      { text: 'بلسم', item: 'hair conditioner', handling: 'fairly_sure', note: 'Brand and hair type not stated.' },
    ],
  },
];

// Attach verbatim text. Parts of a split list get the lines that hold their items.
const SPLIT: Record<string, (b: string) => string> = {
  'ramadan-A': (b) => b.split('\n').slice(0, 8).join('\n'),
  'ramadan-B': (b) => [b.split('\n')[0], ...b.split('\n').slice(8)].join('\n'),
  'categories-meat': (b) => b.split('\n').slice(0, 3).join('\n'),
  'categories-dairy': (b) => b.split('\n').slice(3).join('\n'),
  'sauces-cheeses': (b) => b.split('\n').slice(0, 14).join('\n'),
  'desserts': (b) => b.split('\n').slice(14).join('\n'),
  'dashes-A': (b) => b.split(/\s*-\s*/).slice(0, 11).join('-'),
  'dashes-B': (b) => b.split(/\s*-\s*/).slice(11).join(' - '),
};
for (const l of lists) {
  const block = blocks[l.source] ?? '';
  l.text = SPLIT[l.id]?.(block) ?? block;
  // Every expected item must be visible in its list text (guards against typos in the answer key).
  for (const e of l.expected) {
    const words = e.text.split(/\s+|\n/).filter((w) => !/^[٠-٩\d]+$/.test(w));
    for (const w of words) if (!l.text.includes(w.replace(/[()]/g, ''))) throw new Error(`${l.id}: "${w}" not in list text`);
  }
}

const out = {
  note: 'Real shopping lists from the founder\'s family and friends (2026-12-15), verbatim, with the expected reading of each item. Long lists are also tested whole (fullLists).',
  handlingKey: {
    assume: 'obvious normal version: price it, one-line assumption [D8]',
    fix_quietly: 'typo/stretched letters/nickname: fix silently [D36]',
    fairly_sure: 'best guess + one tappable line [D36]',
    ask: 'ask with tap options in the single round [D8]',
    conditional: 'only if the price is good: one-line verdict, never dropped silently [D50]',
    out_of_scope: '[D34]',
  },
  fullLists: blocks.map((text, i) => ({ source: i, text, parts: lists.filter((l) => l.source === i).map((l) => l.id) })),
  lists,
};
writeFileSync('data/test-lists/real-lists.json', JSON.stringify(out, null, 2) + '\n');
const items = lists.reduce((n, l) => n + l.expected.length, 0);
const by = (h: Handling) => lists.flatMap((l) => l.expected).filter((e) => e.handling === h).length;
console.log(`${blocks.length} source lists → ${lists.length} test lists, ${items} items: assume ${by('assume')}, fix ${by('fix_quietly')}, fairly sure ${by('fairly_sure')}, ask ${by('ask')}, conditional ${by('conditional')}; review ${lists.flatMap((l) => l.expected).filter((e) => e.review).length}`);
