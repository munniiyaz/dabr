# AI layer [D46]

**The AI talks; the engine calculates.** One chat turn is three steps:

1. **Read** (`src/understand.ts`): the model turns the user's message into a structured list: items, product kind, brands, quantity, and whether to assume, fix quietly, ask, or treat as "only if the price is good" [D8, D36, D42, D50]. It never sees prices.
2. **Price** (`src/facts.ts`): the reading becomes engine requests; the deterministic engine prices them; the result is packed as **facts** with every number already written out.
3. **Reply** (`src/reply.ts`): the model writes the friend's reply from the facts [D12–D15]. **The number check** (`src/numbers.ts`) rejects any number that isn't in the facts or the user's own message (Arabic-Indic digits included). A rejected reply is rewritten (up to 3 tries), then replaced by a plain template built from the facts.

`src/chat.ts` runs a turn. `src/catalogue.ts` turns test-slice listings into engine data (matching via `matcher/`). `src/model.ts` talks to the Anthropic API with plain `fetch` (no SDK), so the same code runs in Node, in Supabase Edge Functions and in tests; `FakeModel` scripts the model for tests.

This is a fixed pipeline rather than a free tool-calling loop: the model can't skip the engine, each step is testable on its own, and it costs fewer calls.

## Tests
`npm test` runs everything, using a fake model (no key needed).

## The Anthropic API key — where it goes
The key is a password for your Anthropic account. **Never paste it into a chat, a code file, or GitHub.** It lives in two places only:

**1. Supabase (for the app, permanent).** Supabase dashboard → project **Dabr** → **Edge Functions** → **Secrets** → **Add new secret**: name `ANTHROPIC_API_KEY`, value = your key → **Save**. The `chat` function (`supabase/functions/chat/`) reads it from there; the app never holds the key.

**2. A local file on your Mac (for the benchmark only).** A plain-text file named `dabr-key.txt`, in a folder **outside** this repo, containing one line:
```
ANTHROPIC_API_KEY=sk-ant-...
```
`.gitignore` blocks `*.env` files anyway. Run the benchmark with:
```
node --env-file=../dabr-key.txt ai/eval/benchmark.ts --models claude-haiku-5-5,claude-sonnet-5-5
```

## Benchmark
`ai/eval/benchmark.ts` reads the 13 real lists (`data/test-lists/`), scores each model against the expected readings confirmed by the founder, and records Dabr's full reply for each list. Report: `ai/eval/reports/benchmark-<date>.md`. Options: `--lists a,b`, `--full` (the 9 long lists read whole), `--no-replies`, `--dry-run` (plays back the expected readings: checks the harness at no cost).

## Not yet
- The "is this a good price?" verdict uses other stores only; price history comes with data collection [D50].
- Memory, partial-result re-runs across turns, location/drive times and delivery coverage come with the app [D9, D16, D29].
- `supabase/functions/chat` is written but not deployed; it uses the test-slice catalogue until prices are in the database.
