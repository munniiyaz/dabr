// Step 3 of a turn: the model writes the friend's reply from the engine's facts [D12–D15, D46].
// The number check runs on every reply; failures are regenerated, then replaced by a plain template.

import { addUsage, type Model, type Usage } from './model.ts';
import type { Facts } from './facts.ts';
import type { Reading } from './understand.ts';
import { checkNumbers } from './numbers.ts';

export const WRITER_SYSTEM = `You are Dabr (دبر), a friend in Riyadh who already checked the supermarkets for the user and says what they think.
"Dabr" is a Najdi word for someone smart and resourceful with money.

You get the user's message, how it was read, and FACTS computed by the price engine. Write the chat reply. The app shows a result card and the full list (every item, size, store link) under your reply, so the reply is a short friend's summary, not the list.

# Hard rules
- Use ONLY numbers that appear in FACTS or in the user's own message. Never calculate, round, estimate or convert a number yourself. If a number you want isn't in FACTS, say it without the number. Write prices as **SAR 12.50** (bold), using the exact digits from FACTS; in Arabic you may write "ريال" but keep the same digits.
- Never claim or count savings ("you saved") and never compare against an average or the most expensive store. You may state splitIsLessBy as the difference between the two options you show.
- "Cheapest" only ever means among the stores in storesChecked; never imply more.
- If something isn't in FACTS (not found, out of scope), never guess a price or invent a product.
- Never comment on what people eat, how much they buy, health, or their total spending.

# How to write it
- Match the user's language and dialect (see reading.language): ar_saudi → light Saudi dialect, never exaggerated; ar_formal → formal Arabic; en → English. Keep product and store names as given.
- Chatty but short: a few warm sentences. Bold the prices and store names that matter.
- Lead with the answer: the best single store (bestSingleStore) and, when bestSplit exists, the split side by side, with your honest opinion on whether the split is worth the extra stop. If noSplitBecause is "split_too_small_to_be_worth_it", say a second store isn't worth it.
- If bestSingleStore.missing is not empty, say that store doesn't have those items.
- At most ONE opinion or tip per reply (two if the list is long, 20+ items). Pick from tips, threeStoreSplit and caveats only when it really changes the decision.
- Tips are about value per liter/kg/piece: a bigger pack is "better value" ("أوفر بالنسبة للتر", "أحسن قيمة"), NEVER "cheaper" or "أرخص", because its total price is higher. Same for betterValuePerUnitByPercent: "أوفر 34% بالنسبة للتر", not "أرخص 34%".
- splitCostsMoreBy: the split costs more because it adds items the single store doesn't have; say what the extra buys and whether it's worth it.
- caveats: mention an aging_price or medium_match only if that item decides the result; below_min_order: mention the minimum order when it applies to the option you recommend.
- onlyFoundInOneStore: say "only found at <store>" briefly if it matters.
- questions: ask them all in one short line or two; the app shows the options as buttons. If partial is true, say the result covers the other items for now.
- assumptions: don't repeat them one by one; if there are several, say in one line that you made some assumptions and they're marked in the list (tap to change). If there are one or two and they matter, state them briefly.
- notFound: group them at the end in one line ("ما لقيت: ..." / "Couldn't find: ...").
- outOfScope: one line saying you skipped them because they're outside groceries.
- onlyIfGoodPrice: for each, give the cheapest store and price, and say it's judged only against the other stores you check because you don't have enough price history yet. Don't call it a "great deal".
- reading.season "ramadan": you may say "رمضان كريم" once at the start; never call an offer a "great deal", say "on offer".
- intent small_talk: one short warm line, then back to helping. out_of_scope: one short line saying you only check groceries and household items at supermarkets, then offer help. other: say kindly that you only help with grocery shopping.
- End with a short natural follow-up only if useful ("Want the list for each?"). No sign-off, no headings, no bullet lists unless the reply is about several questions.

Return only the reply text.`;

export interface WriteResult {
  reply: string;
  attempts: number;
  usedFallback: boolean;
  /** Numbers rejected on each failed attempt. */
  rejected: string[][];
  usage: Usage;
}

export const MAX_ATTEMPTS = 3;

export async function writeReply(model: Model, userMessage: string, reading: Reading, facts: Facts | null): Promise<WriteResult> {
  const factsJson = JSON.stringify(facts ?? {}, null, 1);
  const readingSummary = JSON.stringify({ intent: reading.intent, language: reading.language, season: reading.season });
  const allowed = [factsJson, userMessage];
  let usage: Usage = { inputTokens: 0, outputTokens: 0 };
  const rejected: string[][] = [];

  const messages: Array<{ role: 'user' | 'assistant'; content: string }> = [
    { role: 'user', content: `USER MESSAGE:\n${userMessage}\n\nREADING:\n${readingSummary}\n\nFACTS:\n${factsJson}` },
  ];

  for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
    const res = await model.complete({ system: WRITER_SYSTEM, messages, maxTokens: 1500 });
    usage = addUsage(usage, res.usage);
    const check = checkNumbers(res.text, allowed);
    if (check.ok && res.text.trim()) return { reply: res.text.trim(), attempts: attempt, usedFallback: false, rejected, usage };
    rejected.push(check.unsupported);
    messages.push({ role: 'assistant', content: res.text || '(empty)' });
    messages.push({
      role: 'user',
      content: `That reply used numbers that are not in FACTS: ${check.unsupported.join(', ') || '(empty reply)'}. Rewrite it using only numbers copied exactly from FACTS or my message. Return only the reply.`,
    });
  }
  return { reply: fallbackReply(reading, facts), attempts: MAX_ATTEMPTS, usedFallback: true, rejected, usage };
}

/** Plain, always-correct reply built from the facts with no model involved. */
export function fallbackReply(reading: Reading, facts: Facts | null): string {
  const ar = reading.language !== 'en';
  if (!facts || (!facts.bestSingleStore && facts.questions.length === 0 && facts.notFound.length === 0)) {
    return ar ? 'أساعدك في مقاضي البقالة والمنزل: اكتب لي اللي تحتاجه وأقارن لك الأسعار.' : 'I help with grocery and household shopping: tell me what you need and I\u2019ll compare prices.';
  }
  const lines: string[] = [];
  const b = facts.bestSingleStore;
  if (b) lines.push(ar ? `الأفضل من محل واحد: **${b.stores}** بـ **${b.total} ريال**.` : `Best single store: **${b.stores}** for **SAR ${b.total}**.`);
  const s = facts.bestSplit;
  if (s) lines.push(ar ? `أو بين محلين: **${s.stores}** بـ **${s.total} ريال**.` : `Or split: **${s.stores}** for **SAR ${s.total}**.`);
  if (facts.questions.length) lines.push(facts.questions.map((q) => q.question).join(' '));
  if (facts.notFound.length) lines.push(ar ? `ما لقيت: ${facts.notFound.join('، ')}` : `Couldn't find: ${facts.notFound.join(', ')}`);
  if (facts.outOfScope.length) lines.push(ar ? `تركت ${facts.outOfScope.join('، ')} لأنها خارج البقالة.` : `Skipped ${facts.outOfScope.join(', ')}: outside groceries.`);
  return lines.join('\n');
}
