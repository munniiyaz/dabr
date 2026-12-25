// The language model behind Dabr, behind a small interface so it can be swapped or faked in tests.
// No SDK: plain fetch, so the same code runs in Node, in Supabase edge functions (Deno) and in the app's server code.

export interface ToolSpec {
  name: string;
  description: string;
  input_schema: Record<string, unknown>;
}

export interface ModelRequest {
  system: string;
  messages: Array<{ role: 'user' | 'assistant'; content: string }>;
  /** When set, the model must answer by calling this tool; its input is returned as `toolInput`. */
  tool?: ToolSpec;
  maxTokens?: number;
}

export interface ModelResponse {
  text: string;
  toolInput?: unknown;
  /** inputTokens counts uncached input only; cached reads and cache writes are counted separately. */
  usage: Usage;
  model: string;
}

export interface Usage {
  inputTokens: number;
  outputTokens: number;
  cacheReadTokens?: number;
  cacheWriteTokens?: number;
}

export interface Model {
  readonly id: string;
  complete(req: ModelRequest): Promise<ModelResponse>;
}

export interface AnthropicOptions {
  apiKey: string;
  model: string;
  fetch?: typeof fetch;
  baseUrl?: string;
  /** Retries for overload/rate-limit responses. */
  retries?: number;
}

const API_VERSION = '2023-06-01';

export class AnthropicModel implements Model {
  readonly id: string;
  private readonly opts: Required<Omit<AnthropicOptions, 'fetch'>> & { fetch: typeof fetch };

  constructor(opts: AnthropicOptions) {
    if (!opts.apiKey) throw new Error('ANTHROPIC_API_KEY is missing');
    this.id = opts.model;
    this.opts = {
      apiKey: opts.apiKey,
      model: opts.model,
      baseUrl: opts.baseUrl ?? 'https://api.anthropic.com',
      retries: opts.retries ?? 3,
      fetch: opts.fetch ?? globalThis.fetch.bind(globalThis),
    };
  }

  async complete(req: ModelRequest): Promise<ModelResponse> {
    const body: Record<string, unknown> = {
      model: this.opts.model,
      max_tokens: req.maxTokens ?? 4096,
      // The instructions are the same on every message, so they're cached: repeats cost a tenth [D51].
      system: [{ type: 'text', text: req.system, cache_control: { type: 'ephemeral' } }],
      messages: req.messages,
    };
    if (req.tool) {
      body.tools = [req.tool];
      // "auto" rather than a forced tool choice: forced choices aren't accepted with every thinking setting.
      // The system prompt tells the model to call the tool; a missing call is treated as an error by the caller.
      body.tool_choice = { type: 'auto' };
    }

    for (let attempt = 0; ; attempt++) {
      const res = await this.opts.fetch(`${this.opts.baseUrl}/v1/messages`, {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
          'x-api-key': this.opts.apiKey,
          'anthropic-version': API_VERSION,
        },
        body: JSON.stringify(body),
      });
      if ((res.status === 429 || res.status === 529 || res.status >= 500) && attempt < this.opts.retries) {
        await new Promise((r) => setTimeout(r, 1000 * 2 ** attempt));
        continue;
      }
      if (!res.ok) {
        // Never include the key in errors; the response body doesn't contain it.
        throw new Error(`Anthropic API ${res.status}: ${(await res.text()).slice(0, 500)}`);
      }
      const json = (await res.json()) as {
        model: string;
        content: Array<{ type: string; text?: string; name?: string; input?: unknown }>;
        usage: { input_tokens: number; output_tokens: number; cache_read_input_tokens?: number; cache_creation_input_tokens?: number };
      };
      const text = json.content
        .filter((c) => c.type === 'text')
        .map((c) => c.text ?? '')
        .join('')
        .trim();
      const toolUse = req.tool ? json.content.find((c) => c.type === 'tool_use' && c.name === req.tool?.name) : undefined;
      return {
        text,
        toolInput: toolUse?.input,
        usage: {
          inputTokens: json.usage.input_tokens,
          outputTokens: json.usage.output_tokens,
          cacheReadTokens: json.usage.cache_read_input_tokens ?? 0,
          cacheWriteTokens: json.usage.cache_creation_input_tokens ?? 0,
        },
        model: json.model,
      };
    }
  }
}

/** Price per million tokens (USD), for benchmark cost reports. From platform.claude.com/docs/en/models/overview. */
export const PRICES_PER_MTOK: Record<string, { input: number; output: number }> = {
  'claude-haiku-5-5': { input: 0.1, output: 0.5 },
  'claude-sonnet-5-5': { input: 2, output: 10 },
  'claude-opus-5-5': { input: 4, output: 20 },
};

/** Cost of one call in USD. Cache writes cost 1.25× input, cache reads 0.1× input. */
export function costUsd(model: string, u: Usage): number {
  const p = PRICES_PER_MTOK[model];
  if (!p) return NaN;
  return (u.inputTokens * p.input + (u.cacheWriteTokens ?? 0) * p.input * 1.25 + (u.cacheReadTokens ?? 0) * p.input * 0.1 + u.outputTokens * p.output) / 1e6;
}

export function addUsage(a: Usage, b: Usage): Usage {
  return {
    inputTokens: a.inputTokens + b.inputTokens,
    outputTokens: a.outputTokens + b.outputTokens,
    cacheReadTokens: (a.cacheReadTokens ?? 0) + (b.cacheReadTokens ?? 0),
    cacheWriteTokens: (a.cacheWriteTokens ?? 0) + (b.cacheWriteTokens ?? 0),
  };
}

/** A scripted model for tests: returns the given responses in order. */
export class FakeModel implements Model {
  readonly id = 'fake';
  readonly calls: ModelRequest[] = [];
  private readonly script: Array<Partial<ModelResponse> | ((req: ModelRequest) => Partial<ModelResponse>)>;

  constructor(script: Array<Partial<ModelResponse> | ((req: ModelRequest) => Partial<ModelResponse>)>) {
    this.script = [...script];
  }

  async complete(req: ModelRequest): Promise<ModelResponse> {
    this.calls.push(req);
    const next = this.script.shift();
    if (!next) throw new Error('FakeModel: no more scripted responses');
    const r = typeof next === 'function' ? next(req) : next;
    return { text: r.text ?? '', toolInput: r.toolInput, usage: r.usage ?? { inputTokens: 0, outputTokens: 0 }, model: 'fake' };
  }
}
