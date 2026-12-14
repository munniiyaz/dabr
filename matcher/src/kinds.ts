// Product-kind rules [D7, D37]: same kind = comparable. Ordered from specific to general; first match wins.
// Each rule sees the normalized name (English and/or Arabic). Kinds the rules can't place stay unknown (never compared).

export type BaseUnit = 'ml' | 'g' | 'piece' | 'sheet';

export interface KindRule {
  kind: string;
  /** Unit the kind is compared in. */
  unit: BaseUnit;
  isFresh: boolean;
  test: (n: string) => boolean;
}

const has = (n: string, re: RegExp): boolean => re.test(n);

const FLAVOURED = /flavou?r|strawberry|mango|chocolate|banana|vanilla|protein|date milk|caramel|kefir|ayran|lacto|نكهه|فراوله|شوكولا|موز|مانجو/;
const LONG_LIFE = /long life|uht|طويل الاجل|معقم/;

function milkFat(n: string, base: string): string {
  if (has(n, /skim|fat free|خالي الدسم/)) return `${base}.skimmed`;
  if (has(n, /low fat|light|قليل الدسم/)) return `${base}.low_fat`;
  return `${base}.full_fat`; // "full fat", "full cream", "كامل الدسم", or unstated
}

export const KIND_RULES: KindRule[] = [
  // Dairy
  { kind: 'milk.fresh', unit: 'ml', isFresh: true, test: (n) => has(n, /\bmilk\b|حليب/) && !has(n, FLAVOURED) && !has(n, LONG_LIFE) && !has(n, /powder|condensed|evaporated|camel|بودره|مجفف|مكثف|coconut|almond|oat|soy|bread|samoli|toast|brioche|خبز|صامولي/) },
  { kind: 'laban', unit: 'ml', isFresh: true, test: (n) => has(n, /\blaban\b|لبن/) && !has(n, FLAVOURED) },
  { kind: 'yoghurt', unit: 'g', isFresh: true, test: (n) => has(n, /yogh?urt|زبادي/) && !has(n, FLAVOURED) && !has(n, /greek|drink/) },
  { kind: 'eggs', unit: 'piece', isFresh: true, test: (n) => has(n, /\beggs?\b|بيض/) && !has(n, /pastry|roll|noodle|quail|chocolate|kinder|سمان/) },
  { kind: 'cheese.cream.jar', unit: 'g', isFresh: true, test: (n) => has(n, /cream cheese|جبنه.*كريم/) },
  // Rice
  { kind: 'rice.basmati', unit: 'g', isFresh: false, test: (n) => has(n, /rice|ارز|رز/) && has(n, /basmati|mazza|muzza|sella|sela|بسمتي|مزه/) && !has(n, /brown|بني/) },
  { kind: 'rice.brown', unit: 'g', isFresh: false, test: (n) => has(n, /rice|ارز/) && has(n, /brown|بني/) },
  { kind: 'rice.calrose', unit: 'g', isFresh: false, test: (n) => has(n, /rice|ارز/) && has(n, /calrose|كالروز/) },
  { kind: 'rice.egyptian', unit: 'g', isFresh: false, test: (n) => has(n, /rice|ارز/) && has(n, /egyptian|camoleno|مصري/) },
  { kind: 'rice.parboiled', unit: 'g', isFresh: false, test: (n) => has(n, /rice|ارز/) && has(n, /parboiled|golden|chopstick|american long/) },
  { kind: 'rice.long_grain', unit: 'g', isFresh: false, test: (n) => has(n, /rice|ارز/) && has(n, /long grain|fragrant|biryani/) },
  // Pantry
  { kind: 'dates.sukkari', unit: 'g', isFresh: false, test: (n) => has(n, /dates|تمر/) && has(n, /sukkari|sukari|سكري/) },
  { kind: 'sugar.brown', unit: 'g', isFresh: false, test: (n) => has(n, /sugar|(^|\s)سكر(\s|$)/) && has(n, /brown|raw|بني/) },
  { kind: 'sugar.cubes', unit: 'g', isFresh: false, test: (n) => has(n, /sugar|(^|\s)سكر(\s|$)/) && has(n, /cube|مكعب/) },
  { kind: 'sugar.white', unit: 'g', isFresh: false, test: (n) => has(n, /sugar|(^|\s)سكر(\s|$)/) && !has(n, /free|substitute|sweetener|syrup|icing/) },
  { kind: 'oil.sunflower', unit: 'ml', isFresh: false, test: (n) => has(n, /\boil\b|زيت/) && has(n, /sunflower|دوار الشمس/) && !has(n, /corn|ذره|blend/) },
  { kind: 'oil.corn', unit: 'ml', isFresh: false, test: (n) => has(n, /\boil\b|زيت/) && has(n, /corn|ذره/) },
  { kind: 'oil.vegetable', unit: 'ml', isFresh: false, test: (n) => has(n, /\boil\b|زيت/) && has(n, /vegetable|blend|نباتي/) },
  { kind: 'pasta.spaghetti', unit: 'g', isFresh: false, test: (n) => has(n, /spaghetti|سباغيتي|سباجيتي/) },
  { kind: 'tea.black.bags', unit: 'piece', isFresh: false, test: (n) => has(n, /\btea\b|شاي/) && has(n, /bags?\b|teabags|اكياس|كيس|\d+tea/) && !has(n, /green|herbal|camomile|chamomile|mint|ginger|hibiscus|اخضر|نعناع/) },
  // Water
  { kind: 'water.sparkling', unit: 'ml', isFresh: false, test: (n) => has(n, /\bwater\b|مياه|مويه/) && has(n, /sparkling|soda|غازي/) },
  { kind: 'water.bottled', unit: 'ml', isFresh: false, test: (n) => has(n, /\bwater\b|مياه/) && !has(n, /flavou?r|lemon|strawberry|peach|mastic|sprite|coconut|soft drink/) },
  // Bakery
  { kind: 'bread.samoli', unit: 'piece', isFresh: true, test: (n) => has(n, /samoli|صامولي/) },
  { kind: 'bread.brown.sliced', unit: 'g', isFresh: true, test: (n) => has(n, /bread|خبز/) && has(n, /brown|wheat|\bبر\b|اسمر/) && has(n, /slice|toast|شرائح/) && !has(n, /mini|melba|rusk|crisp|keto|gluten|seed/) },
  { kind: 'bread.white.sliced', unit: 'g', isFresh: true, test: (n) => has(n, /bread|خبز/) && has(n, /slice|شرائح|toast/) && !has(n, /keto|gluten|brioche|seed|milk|sourdough|multigrain/) },
  // Poultry
  { kind: 'chicken.marinated.whole', unit: 'g', isFresh: true, test: (n) => has(n, /chicken|دجاج/) && has(n, /marinated|متبل/) },
  { kind: 'chicken.frozen.whole', unit: 'g', isFresh: false, test: (n) => has(n, /chicken|دجاج/) && (has(n, /frozen|مجمد/) || (has(n, /griller/) && !has(n, /fresh|طازج/))) },
  { kind: 'chicken.fresh.whole', unit: 'g', isFresh: true, test: (n) => has(n, /chicken|دجاج/) && has(n, /fresh|طازج|whole|كامل/) && !has(n, /breast|wing|thigh|leg|liver|nugget|burger|صدور|اجنحه/) },
  // Home care, paper, baby
  { kind: 'dish_soap', unit: 'ml', isFresh: false, test: (n) => has(n, /dish|صحون/) && has(n, /liqu?i?d|soap|سائل|gel/) && !has(n, /dishwasher|rinse|detergent salt|paste|tablet/) },
  { kind: 'laundry.powder', unit: 'g', isFresh: false, test: (n) => has(n, /powder|مسحوق/) && has(n, /laundry|detergent|غسيل/) },
  { kind: 'tissues.facial', unit: 'sheet', isFresh: false, test: (n) => has(n, /facial|مناديل/) && !has(n, /toilet|حمام|kitchen|مطبخ/) },
  { kind: 'toilet_paper', unit: 'piece', isFresh: false, test: (n) => has(n, /toilet|bath tissue|حمام/) && has(n, /paper|tissue|roll|مناديل|لفات/) && !has(n, /seat|cover|shower|shattaf/) },
  { kind: 'diapers.size4plus', unit: 'piece', isFresh: false, test: (n) => has(n, /diaper|daiper|حفاض/) && has(n, /size 4\s*\+|size 4 plus|4\+|large plus/) },
  { kind: 'diapers.size4', unit: 'piece', isFresh: false, test: (n) => has(n, /diaper|daiper|حفاض/) && has(n, /size 4\b|مقاس 4/) && !has(n, /culotte|pants/) },
  { kind: 'diapers.size5', unit: 'piece', isFresh: false, test: (n) => has(n, /diaper|daiper|حفاض/) && has(n, /size 5\b|مقاس 5/) },
  // Produce (D37: origin doesn't matter by default; variety does where people care)
  { kind: 'produce.tomato.cherry', unit: 'g', isFresh: true, test: (n) => has(n, /tomato|طماطم/) && has(n, /cherry|candy|شيري/) },
  { kind: 'produce.tomato', unit: 'g', isFresh: true, test: (n) => has(n, /tomato|طماطم|بندوره/) && !has(n, /paste|sauce|ketchup|معجون/) },
  { kind: 'produce.onion.green', unit: 'g', isFresh: true, test: (n) => has(n, /green onion|spring onion|بصل اخضر/) },
  { kind: 'produce.onion.red', unit: 'g', isFresh: true, test: (n) => has(n, /onion|بصل/) && has(n, /red|احمر/) },
  { kind: 'produce.onion.white', unit: 'g', isFresh: true, test: (n) => has(n, /onion|بصل/) },
  { kind: 'produce.potato.sweet', unit: 'g', isFresh: true, test: (n) => has(n, /sweet potato|بطاطا حلوه/) },
  { kind: 'produce.potato', unit: 'g', isFresh: true, test: (n) => has(n, /potato|بطاطس|بطاطا/) && !has(n, /chips|fries/) },
  { kind: 'produce.cucumber', unit: 'g', isFresh: true, test: (n) => has(n, /cucumber|خيار/) },
  { kind: 'produce.carrot', unit: 'g', isFresh: true, test: (n) => has(n, /carrot|جزر/) },
  { kind: 'produce.lemon', unit: 'g', isFresh: true, test: (n) => has(n, /lemon|ليمون/) && !has(n, /grass|juice|dish|liquid|soft drink|sprite|soda|water|flavou?r/) },
  { kind: 'produce.eggplant', unit: 'g', isFresh: true, test: (n) => has(n, /eggplant|باذنجان/) },
  { kind: 'produce.zucchini', unit: 'g', isFresh: true, test: (n) => has(n, /zucchini|zuccini|كوسه/) },
  { kind: 'produce.capsicum', unit: 'g', isFresh: true, test: (n) => has(n, /capsicum|bell pepper|roman .*pepper|فلفل رومي/) },
  { kind: 'produce.chili', unit: 'g', isFresh: true, test: (n) => has(n, /hot pepper|chili|حار/) },
  { kind: 'produce.lettuce', unit: 'g', isFresh: true, test: (n) => has(n, /lettuce|خس/) },
  { kind: 'produce.garlic', unit: 'g', isFresh: true, test: (n) => has(n, /garlic|ثوم/) },
  { kind: 'produce.coriander', unit: 'piece', isFresh: true, test: (n) => has(n, /coriander|كزبره/) },
  { kind: 'produce.mint', unit: 'piece', isFresh: true, test: (n) => has(n, /mint leaves|نعناع/) },
  { kind: 'produce.banana', unit: 'g', isFresh: true, test: (n) => has(n, /banana|موز/) },
  { kind: 'produce.apple.green', unit: 'g', isFresh: true, test: (n) => has(n, /\bapples?\b|تفاح/) && has(n, /green|اخضر/) },
  { kind: 'produce.apple.red', unit: 'g', isFresh: true, test: (n) => has(n, /\bapples?\b|تفاح/) },
  { kind: 'produce.orange', unit: 'g', isFresh: true, test: (n) => has(n, /orange|برتقال/) && !has(n, /pepper/) },
  { kind: 'produce.grapes', unit: 'g', isFresh: true, test: (n) => has(n, /grape|عنب/) && !has(n, /grapefruit/) },
  { kind: 'produce.watermelon', unit: 'g', isFresh: true, test: (n) => has(n, /watermelon|بطيخ|حبحب/) },
  { kind: 'produce.mango', unit: 'g', isFresh: true, test: (n) => has(n, /mango|مانجو/) },
  { kind: 'produce.pomegranate', unit: 'g', isFresh: true, test: (n) => has(n, /pomegranate|رمان/) },
];

/** Classify a normalized name into a kind. Fat level is folded in for milk and laban. */
export function classify(n: string): { kind: string; unit: BaseUnit; isFresh: boolean } | null {
  for (const r of KIND_RULES) {
    if (!r.test(n)) continue;
    const kind = r.kind === 'milk.fresh' ? milkFat(n, 'milk.fresh') : r.kind === 'laban' ? milkFat(n, 'laban') : r.kind;
    return { kind, unit: r.unit, isFresh: r.isFresh };
  }
  return null;
}
