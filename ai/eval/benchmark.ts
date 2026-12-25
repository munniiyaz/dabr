// Benchmark: how well each model reads the founder's real shopping lists, and what Dabr would reply.
// Needs the API key in the environment. The key is read from the env file and never printed.
//
//   node --env-file=../dabr-key.txt ai/eval/benchmark.ts --models claude-haiku-5-5,claude-sonnet-5-5
//   options: --lists ramadan-A,desserts   only these lists
//            --full                       also read the 9 original long lists whole [D42]
//            --no-replies                 skip writing replies (reading only)
//
// Output: ai/eval/reports/benchmark-<date>.md and .json

import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { normalize } from '../../matcher/src/index.ts';
import { buildCatalogue, type RawListing } from '../src/catalogue.ts';
import { handleTurn, vocabulary } from '../src/chat.ts';
import { canonicalBrand } from '../src/facts.ts';
import { addUsage, AnthropicModel, costUsd, type Model, type Usage } from '../src/model.ts';
import { readMessage, type Handling, type ReadItem } from '../src/understand.ts';

interface Expected {
  text: string;
  item: string;
  brand?: string | string[];
  handling: Handling;
  qty?: string;
  constraint?: string;
  note?: string;
}
interface TestList {
  id: string;
  text: string;
  expected: Expected[];
  checks: string[];
}

// ---------- arguments ----------
const args = process.argv.slice(2);
const arg = (name: string): string | undefined => {
  const i = args.indexOf(name);
  return i >= 0 ? args[i + 1] : undefined;
};
const models = (arg('--models') ?? 'claude-haiku-5-5,claude-sonnet-5-5').split(',').map((s) => s.trim());
const onlyLists = arg('--lists')?.split(',');
const withFull = args.includes('--full');
const withReplies = !args.includes('--no-replies');
const label = arg('--label'); // added to the report's file name, e.g. --label after-fixes
const rescoreFile = arg('--rescore'); // re-score a saved run's readings with the current scoring: no API calls
const dryRun = args.includes('--dry-run'); // plays back the expected readings: checks the harness, costs nothing
const apiKey = process.env.ANTHROPIC_API_KEY ?? '';
if (!apiKey && !dryRun && !rescoreFile) {
  console.error('ANTHROPIC_API_KEY is not set. Run with --env-file=<path to your dabr-key.txt>.');
  process.exit(1);
}

// ---------- data ----------
const data = JSON.parse(readFileSync('data/test-lists/real-lists.json', 'utf8')) as {
  lists: TestList[];
  fullLists: Array<{ source: number; text: string; parts: string[] }>;
};
let lists: TestList[] = data.lists.filter((l) => !onlyLists || onlyLists.includes(l.id));
if (withFull) {
  for (const f of data.fullLists) {
    const parts = data.lists.filter((l) => f.parts.includes(l.id));
    lists.push({ id: `full-${f.source}`, text: f.text, expected: parts.flatMap((p) => p.expected), checks: ['Long list read whole [D42]: at most ~5 questions.'] });
  }
}
lists = lists.filter((l) => l.text);

const load = (f: string): RawListing[] => JSON.parse(readFileSync(`data/test-slice/listings/${f}`, 'utf8'));
const catalogue = buildCatalogue(['danube.json', 'carrefour.synthetic.json', 'lulu.synthetic.json', 'othaim-flyer.synthetic.json'].flatMap(load));
const vocab = vocabulary(catalogue);
const context = { now: '2026-12-14T12:00:00Z' }; // the test slice's capture day, so its prices count as fresh

// ---------- scoring ----------
const squash = (s: string): string =>
  normalize(s)
    .replace(/(.)\1{2,}/g, '$1') // stretched letters
    .replace(/[^\p{L}\p{N}]+/gu, '');
const words = (s: string): Set<string> => new Set(normalize(s).replace(/(.)\1{2,}/g, '$1').split(/[^\p{L}\p{N}]+/u).filter((w) => w.length > 1));

function overlap(a: string, b: string): number {
  const A = squash(a);
  const B = squash(b);
  if (!A || !B) return 0;
  if (A === B) return 1;
  if (A.includes(B) || B.includes(A)) return 0.8;
  const wa = words(a);
  const wb = words(b);
  const inter = [...wa].filter((w) => wb.has(w)).length;
  return inter / Math.max(1, Math.min(wa.size, wb.size)) * 0.7;
}

const GROUP: Record<Handling, string> = { assume: 'decide', fix_quietly: 'decide', fairly_sure: 'decide', ask: 'ask', conditional: 'conditional', out_of_scope: 'out_of_scope' };

interface Pair {
  expected: Expected | null;
  got: ReadItem | null;
  /** The second model item matched to a two-item entry: counts as found, not extra. */
  secondOfTwo?: boolean;
}

/** Expected entries that are headings, not items: the model should put them in headings, not read them as items. */
const isHeading = (e: Expected): boolean => /^\(heading/i.test(e.item);
/** Expected entries that hold two items in one line ("نعناع رمان" = mint + pomegranate): up to 2 model items may match. */
const slotsOf = (e: Expected): number => (/\(two items\)/i.test(e.item) || /two items/i.test(e.note ?? '') ? 2 : 1);

function align(expected: Expected[], got: ReadItem[]): Pair[] {
  const scores: Array<{ e: number; g: number; s: number }> = [];
  expected.forEach((e, ei) => got.forEach((g, gi) => scores.push({ e: ei, g: gi, s: overlap(e.text, g.text) })));
  scores.sort((a, b) => b.s - a.s);
  const usedE = new Map<number, number>();
  const usedG = new Set<number>();
  const pairs: Pair[] = [];
  // First pass: one model item per expected entry; second pass: the extra slot of two-item entries.
  for (const pass of [1, 2]) {
    for (const x of scores) {
      const e = expected[x.e];
      if (!e || x.s < 0.35 || usedG.has(x.g)) continue;
      const n = usedE.get(x.e) ?? 0;
      if (n >= Math.min(pass, slotsOf(e))) continue;
      usedE.set(x.e, n + 1);
      usedG.add(x.g);
      pairs.push({ expected: e, got: got[x.g] ?? null, ...(n > 0 ? { secondOfTwo: true } : {}) });
    }
  }
  expected.forEach((e, i) => !usedE.has(i) && pairs.push({ expected: e, got: null }));
  pairs.sort((a, b) => Number(!!a.secondOfTwo) - Number(!!b.secondOfTwo));
  got.forEach((g, i) => !usedG.has(i) && pairs.push({ expected: null, got: g }));
  // keep the list's order for the report
  const pos = (p: Pair): number => (p.expected ? expected.indexOf(p.expected) : expected.length + got.indexOf(p.got as ReadItem));
  return pairs.sort((a, b) => pos(a) - pos(b));
}

// Same brand, different spelling or script: compare on a squashed form, with a few cross-script aliases.
const BRAND_ALIASES: Record<string, string> = { رويال: 'royal', العسكر: 'askar', فوم: 'foam', kuwaitiflourmills: 'kuwaiti', ماجي: 'maggi', المراعي: 'almarai' };
const squashBrand = (x: string): string => {
  const k = canonicalBrand(x, new Set())
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^\p{L}\p{N}]/gu, '')
    .replace(/^al(?=[a-z]{3})/, '');
  return BRAND_ALIASES[k] ?? k;
};
const brandSet = (b: string | string[] | undefined): string[] => (b === undefined ? [] : Array.isArray(b) ? b : [b]).map(squashBrand).sort();

interface Score {
  expected: number;
  found: number;
  extra: number;
  handlingExact: number;
  handlingGroup: number;
  brandsExpected: number;
  brandsRight: number;
  questions: number;
  expectedQuestions: number;
}
const emptyScore = (): Score => ({ expected: 0, found: 0, extra: 0, handlingExact: 0, handlingGroup: 0, brandsExpected: 0, brandsRight: 0, questions: 0, expectedQuestions: 0 });

function score(pairs: Pair[]): Score {
  const s = emptyScore();
  for (const p of pairs) {
    if (p.secondOfTwo) continue;
    if (p.expected && isHeading(p.expected)) {
      if (p.got) s.extra++; // a heading read as an item
      continue;
    }
    if (p.expected) s.expected++;
    if (p.expected?.handling === 'ask') s.expectedQuestions++;
    if (p.got?.handling === 'ask') s.questions++;
    if (!p.expected && p.got) s.extra++;
    if (!p.expected || !p.got) continue;
    s.found++;
    if (p.expected.handling === p.got.handling) s.handlingExact++;
    if (GROUP[p.expected.handling] === GROUP[p.got.handling]) s.handlingGroup++;
    const eb = brandSet(p.expected.brand);
    if (eb.length > 0) {
      s.brandsExpected++;
      const gb = brandSet(p.got.brands);
      if (eb.length === gb.length && eb.every((b, i) => b === gb[i])) s.brandsRight++;
    }
  }
  return s;
}

const add = (a: Score, b: Score): Score => Object.fromEntries(Object.keys(a).map((k) => [k, a[k as keyof Score] + b[k as keyof Score]])) as unknown as Score;
const pct = (a: number, b: number): string => (b === 0 ? '–' : `${Math.round((100 * a) / b)}%`);

const cell = (s: string | null | undefined): string => (s ?? '').replace(/\|/g, '/').replace(/\n/g, ' ');

// ---------- dry run ----------
function playback(): Model {
  return {
    id: 'playback',
    async complete(req) {
      const usage = { inputTokens: 0, outputTokens: 0 };
      if (!req.tool) return { text: 'OK', usage, model: 'playback' };
      const list = lists.find((l) => l.text === req.messages[0]?.content);
      const items: ReadItem[] = (list?.expected ?? []).map((e) => ({
        text: e.text, item: e.item, kind: null, brands: e.brand === undefined ? [] : Array.isArray(e.brand) ? e.brand : [e.brand],
        quantity: null, sizeWord: null, constraint: e.constraint ?? null, handling: e.handling, assumption: null,
        question: e.handling === 'ask' ? { text: '?', options: ['a', 'b'] } : null,
      }));
      return { text: '', toolInput: { intent: 'list', language: 'ar_saudi', season: null, headings: [], items }, usage, model: 'playback' };
    },
  };
}

// ---------- run ----------
interface ListRun {
  list: string;
  pairs: Pair[];
  score: Score;
  ms: number;
  usage: Usage;
  reply?: string;
  replyAttempts?: number;
  replyFallback?: boolean;
  replyRejected?: string[][];
  replyUsage?: Usage;
  error?: string;
}

const runs: Record<string, ListRun[]> = {};
if (rescoreFile) {
  const saved = JSON.parse(readFileSync(rescoreFile, 'utf8')) as { models: string[]; runs: Record<string, ListRun[]> };
  models.splice(0, models.length, ...saved.models);
  for (const m of saved.models) {
    runs[m] = (saved.runs[m] ?? []).flatMap((r) => {
      const list = lists.find((l) => l.id === r.list);
      if (!list) return [];
      const pairs = align(list.expected, r.pairs.flatMap((p) => (p.got ? [p.got] : [])));
      return [{ ...r, pairs, score: score(pairs) }];
    });
  }
}
for (const modelId of rescoreFile ? [] : models) {
  const model: Model = dryRun ? playback() : new AnthropicModel({ apiKey, model: modelId });
  runs[modelId] = [];
  for (const list of lists) {
    process.stdout.write(`${modelId} · ${list.id} … `);
    const t0 = Date.now();
    try {
      if (withReplies) {
        const turn = await handleTurn({ message: list.text, catalogue, context, reader: model });
        const pairs = align(list.expected, turn.reading.items);
        runs[modelId].push({
          list: list.id, pairs, score: score(pairs), ms: Date.now() - t0, usage: turn.usage.reader,
          reply: turn.reply, replyAttempts: turn.write.attempts, replyFallback: turn.write.usedFallback, replyRejected: turn.write.rejected, replyUsage: turn.usage.writer,
        });
      } else {
        const { reading, usage } = await readMessage(model, list.text, vocab);
        const pairs = align(list.expected, reading.items);
        runs[modelId].push({ list: list.id, pairs, score: score(pairs), ms: Date.now() - t0, usage });
      }
      console.log('done');
    } catch (e) {
      console.log('ERROR');
      runs[modelId].push({ list: list.id, pairs: [], score: emptyScore(), ms: Date.now() - t0, usage: { inputTokens: 0, outputTokens: 0 }, error: String(e).slice(0, 300) });
    }
  }
}

// ---------- report ----------
const date = new Date().toISOString().slice(0, 10);
const fileName = `benchmark-${date}${label ? `-${label.replace(/[^\w-]/g, '')}` : ''}`;
const out: string[] = [];
out.push(`# AI list-reading benchmark — ${date}`, '');
out.push(`Lists: ${lists.length} (from \`data/test-lists/real-lists.json\`). Expected readings confirmed by the founder on 2026-12-15.`);
out.push('Prices: test slice (Danube real; Carrefour, LuLu, Othaim synthetic). Replies use only engine numbers; the number check rejects anything else [D46].', '');
out.push('| Model | Items found | Extra items | Handling exact | Handling close¹ | Brands right | Questions asked / expected | Number-check retries | Fallbacks | Avg time per list | Cost (USD) |');
out.push('|---|---|---|---|---|---|---|---|---|---|---|');
for (const m of models) {
  const r = runs[m] ?? [];
  const s = r.reduce((acc, x) => add(acc, x.score), emptyScore());
  const usd = r.reduce((n, x) => n + costUsd(m, x.usage) + (x.replyUsage ? costUsd(m, x.replyUsage) : 0), 0);
  const retries = r.reduce((n, x) => n + Math.max(0, (x.replyAttempts ?? 1) - 1), 0);
  const fallbacks = r.filter((x) => x.replyFallback).length;
  const errors = r.filter((x) => x.error).length;
  out.push(
    `| ${m}${errors ? ` (${errors} errors)` : ''} | ${s.found}/${s.expected} (${pct(s.found, s.expected)}) | ${s.extra} | ${pct(s.handlingExact, s.found)} | ${pct(s.handlingGroup, s.found)} | ${s.brandsRight}/${s.brandsExpected} | ${s.questions} / ${s.expectedQuestions} | ${retries} | ${fallbacks} | ${(r.reduce((n, x) => n + x.ms, 0) / Math.max(1, r.length) / 1000).toFixed(1)}s | ${usd.toFixed(3)} (${(usd / Math.max(1, r.length)).toFixed(4)} per list) |`,
  );
}
for (const m of models) {
  const r = runs[m] ?? [];
  const n = Math.max(1, r.length);
  const read = r.reduce((u, x) => addUsage(u, x.usage), { inputTokens: 0, outputTokens: 0 } as Usage);
  const write = r.reduce((u, x) => addUsage(u, x.replyUsage ?? { inputTokens: 0, outputTokens: 0 }), { inputTokens: 0, outputTokens: 0 } as Usage);
  out.push(`- ${m} tokens per list: reading ${Math.round(read.outputTokens / n)} out, ${Math.round((read.inputTokens + (read.cacheReadTokens ?? 0) + (read.cacheWriteTokens ?? 0)) / n)} in (${Math.round((read.cacheReadTokens ?? 0) / n)} from cache); reply ${Math.round(write.outputTokens / n)} out, ${Math.round((write.inputTokens + (write.cacheReadTokens ?? 0) + (write.cacheWriteTokens ?? 0)) / n)} in (${Math.round((write.cacheReadTokens ?? 0) / n)} from cache).`);
}
out.push('', '¹ "Close": assume / fix quietly / fairly sure count as one group (all mean "decide without asking"); ask, conditional and out of scope must match.', '');
out.push('"Extra items" are things the model listed that the expected reading doesn\'t have (often a heading read as an item, or one item split in two). Check them in the detail below.', '');

for (const m of models) {
  out.push(`## ${m}`, '');
  for (const r of runs[m] ?? []) {
    const list = lists.find((l) => l.id === r.list);
    out.push(`### ${r.list}`, '');
    if (r.error) {
      out.push(`**Error:** ${r.error}`, '');
      continue;
    }
    out.push('```', list?.text ?? '', '```', '');
    out.push('| Expected | Exp. handling | Model read | Model handling | Brands | Kind | Assumption / question |', '|---|---|---|---|---|---|---|');
    for (const p of r.pairs) {
      const e = p.expected;
      const g = p.got;
      const mark = p.secondOfTwo
        ? '↳ '
        : e && isHeading(e)
          ? g ? '➕ (heading read as an item) ' : '✓ (heading) '
          : !e ? '➕ ' : !g ? '❌ ' : e.handling !== g.handling ? (GROUP[e.handling] === GROUP[g.handling] ? '≈ ' : '⚠️ ') : '';
      const aq = g?.question ? `${g.question.text} [${g.question.options.join(' · ')}]` : g?.assumption;
      out.push(`| ${mark}${cell(e ? `${e.text} → ${e.item}` : '—')} | ${e?.handling ?? ''} | ${cell(g ? `${g.text} → ${g.item}` : '—')} | ${g?.handling ?? ''} | ${cell(g?.brands.join(', '))} | ${cell(g?.kind)} | ${cell(aq)} |`);
    }
    if (r.reply !== undefined) {
      out.push('', `**Dabr's reply**${r.replyFallback ? ' (template fallback: the model kept using numbers not in the facts)' : r.replyAttempts && r.replyAttempts > 1 ? ` (after ${r.replyAttempts - 1} number-check retry; rejected: ${r.replyRejected?.map((x) => x.join(', ')).join(' / ')})` : ''}:`, '');
      out.push(...r.reply.split('\n').map((l) => `> ${l}`));
    }
    out.push('');
  }
}
out.push('Legend: ❌ expected item missing · ➕ extra item · ⚠️ different handling · ≈ different but same group · ↳ second item of a two-item line · ✓ (heading) heading correctly not read as an item.');

mkdirSync('ai/eval/reports', { recursive: true });
writeFileSync(`ai/eval/reports/${fileName}.md`, out.join('\n'));
writeFileSync(`ai/eval/reports/${fileName}.json`, JSON.stringify({ date, models, runs }, null, 1));
console.log(`\nReport: ai/eval/reports/${fileName}.md`);
