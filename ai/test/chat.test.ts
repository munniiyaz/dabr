import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { buildCatalogue, type RawListing } from '../src/catalogue.ts';
import { handleTurn } from '../src/chat.ts';
import { FakeModel, type ModelRequest } from '../src/model.ts';
import type { Reading } from '../src/understand.ts';

const load = (f: string): RawListing[] => JSON.parse(readFileSync(`data/test-slice/listings/${f}`, 'utf8'));
const catalogue = buildCatalogue(['danube.json', 'carrefour.synthetic.json', 'lulu.synthetic.json', 'othaim-flyer.synthetic.json'].flatMap(load));
const context = { now: '2026-12-14T12:00:00Z' };

const item = (o: Partial<Reading['items'][number]>): Reading['items'][number] => ({
  text: '', item: '', kind: null, brands: [], quantity: null, sizeWord: null, constraint: null,
  handling: 'assume', assumption: null, question: null, ...o,
});

const reading: Reading = {
  intent: 'list', language: 'ar_saudi', season: null, headings: [],
  items: [
    item({ text: 'حليب المراعي او نادك', kind: 'milk.fresh.full_fat', brands: ['Almarai', 'نادك'], assumption: 'حليب طازج كامل الدسم' }),
    item({ text: 'رز بسمتي', kind: 'rice.basmati' }),
    item({ text: 'فاكهة', handling: 'ask', question: { text: 'أي فاكهة؟', options: ['موز', 'تفاح'] } }),
    item({ text: 'صنوبر (لو سعره زين)', kind: 'sugar.white', handling: 'conditional' }),
    item({ text: 'قلاية هوائية', handling: 'out_of_scope' }),
    item({ text: 'دريم ويب', brands: ['Dream Whip'], kind: null }),
  ],
};

const factsOf = (req: ModelRequest) => JSON.parse(req.messages[0]!.content.split('FACTS:\n')[1]!);

test('D46: the reader never prices; the engine prices; questions, out-of-scope and unknown items are kept out of the basket', async () => {
  const model = new FakeModel([
    { toolInput: reading },
    (req) => ({ text: `الأرخص **${factsOf(req).bestSingleStore.stores}** بـ **${factsOf(req).bestSingleStore.total} ريال**.` }),
  ]);
  const turn = await handleTurn({ message: 'حليب المراعي او نادك، رز بسمتي، فاكهة', catalogue, context, reader: model });
  const f = turn.facts!;
  assert.ok(f.bestSingleStore, 'a best single store is found');
  assert.equal(f.partial, true, 'D9: partial while a question waits');
  assert.deepEqual(f.questions.map((q) => q.item), ['فاكهة']);
  assert.deepEqual(f.outOfScope, ['قلاية هوائية']);
  assert.ok(f.notFound.includes('دريم ويب'), 'D36: not in our data → not found, never a guessed price');
  assert.equal(f.onlyIfGoodPrice.length, 1, 'D50: the conditional item gets its own verdict, outside the totals');
  // D50: "Almarai or Nadec" → the milk line is one of the two brands.
  const milk = f.bestSingleStore!.parts.flatMap((p) => p.lines).find((l) => l.item.startsWith('حليب'));
  assert.match(milk!.product, /almarai|nadec/i);
  assert.equal(turn.write.attempts, 1);
  // The reader prompt carries no prices at all.
  assert.doesNotMatch(model.calls[0]!.system, /SAR|ريال/);
});

test('D46: a reply with an invented number is regenerated', async () => {
  const model = new FakeModel([
    { toolInput: reading },
    { text: 'Danube is **SAR 999.99**, trust me.' },
    (req) => ({ text: `Best: **SAR ${factsOf(req).bestSingleStore.total}**.` }),
  ]);
  const turn = await handleTurn({ message: 'milk, rice', catalogue, context, reader: model });
  assert.equal(turn.write.attempts, 2);
  assert.deepEqual(turn.write.rejected, [['999.99']]);
  assert.match(turn.reply, new RegExp(turn.facts!.bestSingleStore!.total.replace('.', '\\.')));
});

test('D46: if the writer keeps inventing numbers, the plain template reply is used', async () => {
  const model = new FakeModel([{ toolInput: { ...reading, language: 'en' } }, { text: 'SAR 777.71' }, { text: 'SAR 777.72' }, { text: 'SAR 777.73' }]);
  const turn = await handleTurn({ message: 'milk, rice', catalogue, context, reader: model });
  assert.equal(turn.write.usedFallback, true);
  assert.match(turn.reply, /Best single store/);
  assert.ok(turn.reply.includes(turn.facts!.bestSingleStore!.total));
});

test('D35: small talk goes straight to the writer, with no facts and so no numbers', async () => {
  const model = new FakeModel([{ toolInput: { intent: 'small_talk', language: 'ar_saudi', season: null, headings: [], items: [] } }, { text: 'العفو! تبي شي ثاني للمقاضي؟' }]);
  const turn = await handleTurn({ message: 'شكرا', catalogue, context, reader: model });
  assert.equal(turn.facts, null);
  assert.equal(turn.reply, 'العفو! تبي شي ثاني للمقاضي؟');
});

test('D51: replies with nothing to price go to the light (cheaper) model; lists go to the main writer', async () => {
  const reader = new FakeModel([{ toolInput: { intent: 'small_talk', language: 'en', season: null, headings: [], items: [] } }]);
  const light = new FakeModel([{ text: 'You\u2019re welcome! Anything else for the list?' }]);
  const turn = await handleTurn({ message: 'thanks', catalogue, context, reader, lightWriter: light });
  assert.equal(turn.writerId, 'fake');
  assert.equal(light.calls.length, 1);
  assert.equal(reader.calls.length, 1, 'the reader only read; it did not write');
});

test('D28/D32: the split difference is never negative; a split that adds a missing item "costs more by"', async () => {
  const f = (await handleTurn({
    message: 'x', catalogue, context,
    reader: new FakeModel([{ toolInput: reading }, (req) => ({ text: `**SAR ${factsOf(req).bestSingleStore.total}**` })]),
  })).facts!;
  for (const v of [f.splitIsLessBy, f.splitCostsMoreBy]) if (v !== null) assert.ok(Number(v) > 0);
  assert.ok(!(f.splitIsLessBy && f.splitCostsMoreBy), 'never both');
});
