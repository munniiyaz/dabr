import { test } from 'node:test';
import assert from 'node:assert/strict';
import { AnthropicModel, costUsd } from '../src/model.ts';

test('D51: the instructions are sent with cache control, and the key only in the x-api-key header', async () => {
  let sent: { headers: Record<string, string>; body: { system: Array<{ cache_control?: unknown }> } } | undefined;
  const fakeFetch = (async (_url: string, init: { headers: Record<string, string>; body: string }) => {
    sent = { headers: init.headers, body: JSON.parse(init.body) };
    return new Response(JSON.stringify({ model: 'm', content: [{ type: 'text', text: 'hi' }], usage: { input_tokens: 10, output_tokens: 2, cache_read_input_tokens: 4000 } }), { status: 200 });
  }) as unknown as typeof fetch;
  const m = new AnthropicModel({ apiKey: 'test-key', model: 'claude-sonnet-5-5', fetch: fakeFetch });
  const r = await m.complete({ system: 'long instructions', messages: [{ role: 'user', content: 'x' }] });
  assert.deepEqual(sent?.body.system[0]?.cache_control, { type: 'ephemeral' });
  assert.equal(sent?.headers['x-api-key'], 'test-key');
  assert.doesNotMatch(JSON.stringify(sent?.body), /test-key/);
  assert.equal(r.usage.cacheReadTokens, 4000);
});

test('D51: cost counts cached reads at a tenth of the input price', () => {
  const plain = costUsd('claude-sonnet-5-5', { inputTokens: 4000, outputTokens: 0 });
  const cached = costUsd('claude-sonnet-5-5', { inputTokens: 0, outputTokens: 0, cacheReadTokens: 4000 });
  assert.ok(Math.abs(cached - plain / 10) < 1e-12);
});
