// Supabase Edge Function "chat": one Dabr chat turn on the server.
// The Anthropic API key lives only here, as the secret ANTHROPIC_API_KEY (Supabase → Edge Functions → Secrets).
// The app never holds the key; it calls this function with the signed-in user's token.
//
// Status: not deployed yet. It uses the test-slice catalogue until prices come from the database (build step 5).

import { buildCatalogue, type RawListing } from '../../../ai/src/catalogue.ts';
import { handleTurn } from '../../../ai/src/chat.ts';
import { AnthropicModel } from '../../../ai/src/model.ts';
import danube from '../../../data/test-slice/listings/danube.json' with { type: 'json' };
import carrefour from '../../../data/test-slice/listings/carrefour.synthetic.json' with { type: 'json' };
import lulu from '../../../data/test-slice/listings/lulu.synthetic.json' with { type: 'json' };
import othaim from '../../../data/test-slice/listings/othaim-flyer.synthetic.json' with { type: 'json' };

declare const Deno: { env: { get(name: string): string | undefined }; serve(handler: (req: Request) => Response | Promise<Response>): void };

const catalogue = buildCatalogue([...danube, ...carrefour, ...lulu, ...othaim] as RawListing[]);
const MODEL = Deno.env.get('DABR_MODEL') ?? 'claude-sonnet-5-5';

Deno.serve(async (req) => {
  if (req.method !== 'POST') return new Response('Method not allowed', { status: 405 });
  const apiKey = Deno.env.get('ANTHROPIC_API_KEY');
  if (!apiKey) return Response.json({ error: 'server_not_configured' }, { status: 500 });

  const body = (await req.json().catch(() => null)) as { message?: unknown } | null;
  const message = typeof body?.message === 'string' ? body.message.trim() : '';
  if (!message || message.length > 8000) return Response.json({ error: 'bad_message' }, { status: 400 });

  const model = new AnthropicModel({ apiKey, model: MODEL });
  try {
    // Test slice: prices are dated 2026-12-14, so judge freshness as of that day until live data exists.
    const turn = await handleTurn({ message, catalogue, context: { now: '2026-12-14T12:00:00Z' }, reader: model });
    return Response.json({ reply: turn.reply, reading: turn.reading, facts: turn.facts });
  } catch (e) {
    console.error('chat turn failed', String(e));
    return Response.json({ error: 'turn_failed' }, { status: 502 });
  }
});
