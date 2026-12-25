// One chat turn: read → resolve → engine → facts → reply (with the number check) [D46].

import { KNOWN_BRANDS } from '../../matcher/src/index.ts';
import type { BasketResult, UserContext } from '../../engine/src/index.ts';
import type { Catalogue } from './catalogue.ts';
import { buildFacts, price, resolve, type Facts } from './facts.ts';
import type { Model, Usage } from './model.ts';
import { readMessage, type Reading } from './understand.ts';
import { writeReply, type WriteResult } from './reply.ts';

export interface TurnInput {
  message: string;
  catalogue: Catalogue;
  context: UserContext;
  /** Reads the list. */
  reader: Model;
  /** Writes the reply; defaults to the reader. */
  writer?: Model;
  /** A cheaper model for replies with nothing to price (small talk, off-topic) [D51]. Defaults to the writer. */
  lightWriter?: Model;
}

export interface TurnResult {
  reading: Reading;
  facts: Facts | null;
  result: BasketResult | null;
  reply: string;
  write: WriteResult;
  usage: { reader: Usage; writer: Usage };
  /** Which model wrote the reply. */
  writerId: string;
}

export function vocabulary(catalogue: Catalogue): { kinds: string[]; brands: string[] } {
  const brands = new Set<string>(KNOWN_BRANDS);
  for (const set of catalogue.brandsByKind.values()) for (const b of set) brands.add(b);
  return { kinds: catalogue.kinds.map((k) => k.kind).sort(), brands: [...brands].sort() };
}

export async function handleTurn(input: TurnInput): Promise<TurnResult> {
  const { reading, usage: readerUsage } = await readMessage(input.reader, input.message, vocabulary(input.catalogue));

  let facts: Facts | null = null;
  let result: BasketResult | null = null;
  if (reading.items.length > 0) {
    const resolved = resolve(reading, input.catalogue);
    const priced = price(resolved, input.catalogue, input.context);
    result = priced.result;
    facts = buildFacts(reading, resolved, priced.result, priced.conditional, input.catalogue);
  }

  const writer = facts ? (input.writer ?? input.reader) : (input.lightWriter ?? input.writer ?? input.reader);
  const write = await writeReply(writer, input.message, reading, facts);
  return { reading, facts, result, reply: write.reply, write, usage: { reader: readerUsage, writer: write.usage }, writerId: writer.id };
}
