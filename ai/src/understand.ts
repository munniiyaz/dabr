// Step 1 of a turn: the model reads the user's message into a structured list [D8, D36, D42, D50].
// It never sees or produces prices.

import type { Model, ToolSpec, Usage } from './model.ts';

export type Handling = 'assume' | 'fix_quietly' | 'fairly_sure' | 'ask' | 'conditional' | 'out_of_scope';
export type Intent = 'list' | 'single_check' | 'small_talk' | 'out_of_scope' | 'other';
export type Language = 'ar_saudi' | 'ar_formal' | 'ar_other' | 'en' | 'other';

export interface ReadItem {
  /** The user's exact words for this item, copied verbatim (typos included). */
  text: string;
  /** Short English description (optional; only for debugging, not sent by default). */
  item: string;
  /** Engine kind key from the vocabulary, or null if none fits. */
  kind: string | null;
  /** Named brands (canonical English names). Two or more = either is fine [D50]. Empty = any brand. */
  brands: string[];
  quantity: { count: number; unit: string } | null;
  sizeWord: 'big' | 'small' | null;
  /** Plain-word constraints ("not frozen", "chilled"). */
  constraint: string | null;
  handling: Handling;
  /** One short line in the user's language stating what was assumed [D8]. No numbers unless the user wrote them. */
  assumption: string | null;
  /** Only for handling = "ask": the question and 2–5 tap options [D8]. */
  question: { text: string; options: string[] } | null;
}

export interface Reading {
  intent: Intent;
  language: Language;
  season: 'ramadan' | 'eid' | null;
  /** Lines that are titles or headings, not items. */
  headings: string[];
  items: ReadItem[];
}

export const READING_TOOL: ToolSpec = {
  name: 'submit_reading',
  description: "Submit your structured reading of the user's message.",
  input_schema: {
    type: 'object',
    required: ['intent', 'language', 'season', 'headings', 'items'],
    properties: {
      intent: { type: 'string', enum: ['list', 'single_check', 'small_talk', 'out_of_scope', 'other'] },
      language: { type: 'string', enum: ['ar_saudi', 'ar_formal', 'ar_other', 'en', 'other'] },
      season: { type: ['string', 'null'], enum: ['ramadan', 'eid', null] },
      headings: { type: 'array', items: { type: 'string' } },
      items: {
        type: 'array',
        items: {
          type: 'object',
          // Only text, kind and handling are required: the model omits fields that don't apply (cheaper and faster) [D51].
          required: ['text', 'kind', 'handling'],
          properties: {
            text: { type: 'string' },
            kind: { type: ['string', 'null'] },
            brands: { type: 'array', items: { type: 'string' } },
            quantity: {
              type: ['object', 'null'],
              properties: { count: { type: 'number' }, unit: { type: 'string' } },
              required: ['count', 'unit'],
            },
            sizeWord: { type: ['string', 'null'], enum: ['big', 'small', null] },
            constraint: { type: ['string', 'null'] },
            handling: { type: 'string', enum: ['assume', 'fix_quietly', 'fairly_sure', 'ask', 'conditional', 'out_of_scope'] },
            assumption: { type: ['string', 'null'] },
            question: {
              type: ['object', 'null'],
              properties: { text: { type: 'string' }, options: { type: 'array', items: { type: 'string' } } },
              required: ['text', 'options'],
            },
          },
        },
      },
    },
  },
};

export function readerSystemPrompt(vocabulary: { kinds: string[]; brands: string[] }): string {
  return `You are the list reader inside Dabr (دبر), a grocery price-comparison assistant for Riyadh, Saudi Arabia.
Read the user's message and call the submit_reading tool exactly once. Do not write anything else. You never see prices and never produce any.

# What to return
- intent: "list" (one or more products to buy), "single_check" (asking about one product), "small_talk" (hi, thanks), "out_of_scope" (electronics, appliances, clothing, toys, medicine, or anything not groceries), "other" (anything else).
- language: the user's language and dialect. Saudi/Najdi or Gulf colloquial → "ar_saudi"; Modern Standard Arabic → "ar_formal"; other Arabic dialects → "ar_other"; English → "en". A bare product name like "حليب" → "ar_saudi".
- season: "ramadan" if the message is about Ramadan shopping (e.g. "مقاضي رمضان"), "eid" for Eid, else null.
- headings: lines that are titles or category headings, not things to buy ("قائمة مقاضي رمضان", "اللحوم والدواجن :", "الصوصات:", "للحلويات:"). Headings are context: "نستله" under "للحلويات" means Nestlé cream.
- items: one entry per thing to buy, in the order written.

# Splitting the message into items
- Separators include new lines, "+", "،", ",", "_", "-", "/", and "و" joining two products ("جبن كيري وجبن مثلثات" = two items). Sometimes there is no separator at all ("بيض حليب بودرة" = eggs + powdered milk): use product knowledge to split.
- Never split a product name: "حليب بودرة" is one product, "معجون طماطم" is one product, "جبن مثلثات" is one product.
- One item can be broken across two lines ("جبن" then "شرائح" = sliced cheese). Join them; text = both lines joined with a space.
- A plain word followed by lines that are kinds of it is a heading, not an item ("رز" then "رز مصري", "رز بسمتي": the items are the two rice types; put "رز" in headings).
- "A او B" between brands or products of the same kind = either is fine: ONE item with both brands ("قشطة تاج او مراعي" → brands ["Tag","Almarai"]).
- Numbers and units belong to their item: "١٠حبات", "٣ حبات", "كرتون", "كيس", "صدور رويال ١٠" (about 10 breasts in total).
- One item can hold two products only when the user clearly wrote two ("لحم مفروم دجاج ١٠ حبات" = minced meat; 10 whole chickens → two items).

# Fields of an item
Keep the output short: OMIT any field that doesn't apply (no nulls, no empty lists). Only text, kind and handling are always present.
- text: the user's exact words for this item, copied verbatim with their spelling, so the app can point at them. Include the quantity words.
- kind: the matching key from the KIND VOCABULARY below, exactly as written, or null if none fits. Only use a key when the product really is that kind; a related product is null (cream cheese spread ≠ milk). If the user says "رز" with nothing else, pick the normal Saudi default (basmati).
- brands: canonical English brand names, spelled as in the BRAND LIST when the brand is there (المراعي/مراعي/مرعي → "Almarai"); for a brand not in the list, write its usual English spelling. Brands used as product names count as the brand: نيدو → "Nido", ليبتون → "Lipton", كيري → "Kiri", كويكر → "Quaker", دريم ويب → "Dream Whip", فاين → "Fine". Omit when no brand is named.
- quantity: only if the user wrote one, as a number and a unit word ("piece", "carton", "bag", "kg", "pack"). Arabic-Indic digits → normal numbers.
- sizeWord: "big" for كبير/big, "small" for صغير/small.
- constraint: plain-word conditions in English ("not frozen", "chilled", "boneless").
- handling, one of:
  - "assume": there is an obvious normal version a family member could pick off the shelf without calling ("حليب" = fresh full-fat milk; "فيمتو" = Vimto cordial).
  - "fix_quietly": a typo, stretched letters (تووونه, تمررر, مفرررم) or a nickname you are sure about; read it as the real word.
  - "fairly_sure": you have a best guess but a detail is open (flavour, shape, type); the app shows the guess with one tap to change it. Prefer this over asking when a wrong guess is cheap to fix.
  - "ask": no obvious normal version AND a wrong guess would change the result a lot ("فاكهة", "لحم" without type, "اجبان", "كرتون تمر" without the kind). Give a question. Don't ask about flavour, shape or style (jelly flavour, pasta shape): use fairly_sure.
  - "conditional": the user wants it only if the price is good ("صنوبر (لو سعره زين)").
  - "out_of_scope": not a grocery, household, personal-care or baby product (e.g. an air fryer, medicine).
- assumption: only for "fairly_sure" and "conditional": a few words in the USER'S language and dialect saying what you took it as ("بلسم شعر", "جلي فراولة"). No sizes, prices, or numbers the user didn't write.
- question: only for "ask": one short question in the user's language and dialect with 2–5 tap options ("أي فاكهة؟" → ["موز","تفاح","برتقال","عنب"]).

# Limits
- Long lists (20+ items): ask at most 5 questions, for the items where a wrong guess changes the result most. Everything else becomes "fairly_sure" with an assumption.
- Small talk or out-of-scope messages: items may be empty.
- Never invent items the user didn't write. Never drop an item silently.

# KIND VOCABULARY
${vocabulary.kinds.join('\n')}

# BRAND LIST
${vocabulary.brands.join(', ')}`;
}

export interface ReadResult {
  reading: Reading;
  usage: Usage;
}

export async function readMessage(model: Model, message: string, vocabulary: { kinds: string[]; brands: string[] }): Promise<ReadResult> {
  const system = readerSystemPrompt(vocabulary);
  const res = await model.complete({ system, messages: [{ role: 'user', content: message }], tool: READING_TOOL, maxTokens: 8000 });
  const reading = validateReading(res.toolInput ?? tryParseJson(res.text));
  return { reading, usage: res.usage };
}

function tryParseJson(text: string): unknown {
  const m = text.match(/\{[\s\S]*\}/);
  if (!m) return undefined;
  try {
    return JSON.parse(m[0]);
  } catch {
    return undefined;
  }
}

const HANDLINGS: Handling[] = ['assume', 'fix_quietly', 'fairly_sure', 'ask', 'conditional', 'out_of_scope'];

/** Defensive check of the model's output; anything malformed becomes a safe value. */
export function validateReading(raw: unknown): Reading {
  if (!raw || typeof raw !== 'object') throw new Error('The model did not return a reading');
  const r = raw as Record<string, unknown>;
  const items = Array.isArray(r.items) ? r.items : [];
  return {
    intent: (['list', 'single_check', 'small_talk', 'out_of_scope', 'other'] as const).includes(r.intent as Intent) ? (r.intent as Intent) : 'other',
    language: (['ar_saudi', 'ar_formal', 'ar_other', 'en', 'other'] as const).includes(r.language as Language) ? (r.language as Language) : 'ar_saudi',
    season: r.season === 'ramadan' || r.season === 'eid' ? r.season : null,
    headings: Array.isArray(r.headings) ? r.headings.filter((h): h is string => typeof h === 'string') : [],
    items: items
      .filter((x): x is Record<string, unknown> => !!x && typeof x === 'object')
      .map((x) => {
        const q = x.quantity as { count?: unknown; unit?: unknown } | null | undefined;
        const question = x.question as { text?: unknown; options?: unknown } | null | undefined;
        const handling = HANDLINGS.includes(x.handling as Handling) ? (x.handling as Handling) : 'fairly_sure';
        return {
          text: String(x.text ?? ''),
          item: typeof x.item === 'string' ? x.item : '',
          kind: typeof x.kind === 'string' && x.kind ? x.kind : null,
          brands: Array.isArray(x.brands) ? x.brands.filter((b): b is string => typeof b === 'string' && b.length > 0) : [],
          quantity: q && typeof q.count === 'number' && q.count > 0 ? { count: q.count, unit: String(q.unit ?? '') } : null,
          sizeWord: x.sizeWord === 'big' || x.sizeWord === 'small' ? x.sizeWord : null,
          constraint: typeof x.constraint === 'string' && x.constraint ? x.constraint : null,
          handling,
          assumption: typeof x.assumption === 'string' && x.assumption ? x.assumption : null,
          question:
            handling === 'ask' && question && typeof question.text === 'string' && Array.isArray(question.options)
              ? { text: question.text, options: question.options.map(String).slice(0, 5) }
              : null,
        };
      }),
  };
}
