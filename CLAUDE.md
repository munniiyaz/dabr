# Dabr (دبر) — instructions for coding assistants

Dabr is a chat-based AI grocery price-comparison assistant for Riyadh. The product is fully specified; build to the spec and don't re-decide product questions.

## Read first
- `docs/product-spec.md` — the full spec (14 sections). Rules cite decisions as [D24] etc.
- `docs/decisions.md` — the decision log (source of truth if anything conflicts).
- `docs/technical-design.md` — architecture and build order.
- `docs/mushafna-tech-notes.md` — the founder's previous app (same stack); reuse its setup and lessons.
- `docs/store-feasibility-check.md` — which stores can be sources.

The master copies of these docs live in the Claude Project "Dabr"; `docs/` is a snapshot. If you change a decision, update `docs/decisions.md` and say so.

## Non-negotiable rules
1. **The AI talks; the engine calculates [D46].** Every price, total, ranking and split comes from the deterministic engine in `engine/`. The AI layer never produces numbers; every number in a reply must exist in the engine's output.
2. **Money is integer halalas** (1 SAR = 100 halalas). Never use floating-point SAR for money.
3. **Honest prices [D27]:** price what the user would actually pay for the chosen quantity. Never present a multi-buy's per-unit deal price as the single price.
4. **No savings claims [D15].** Never compute or show "you saved".
5. **Ranking never depends on who pays us [D5].**
6. **Data collection [D33]:** supermarket websites + flyers only in v1; no getting around logins or technical blocks.

## Stack [D48]
React Native (Expo) + TypeScript, Supabase. The engine is plain TypeScript with **no dependencies**, so it can run in the app, in server functions and in tests.

## Engine
- `engine/src/` — pure functions, no I/O, no clock reads (the current time comes in via the context).
- `engine/test/` — Node's built-in test runner; each test names the decision it checks.
- Run: `npm test` (Node ≥ 22.18, runs `.ts` directly via type stripping). Use only erasable TypeScript syntax (no enums, namespaces or parameter properties) and import with `.ts` extensions.
- Numbers in `engine/src/config.ts` are calibration anchors [D20]; change them there, not inline.

## Conventions
- Screens thin, logic in tested TS modules (Mushafna lesson).
- Arabic right-to-left handled per screen, native RTL forced off (see `docs/mushafna-tech-notes.md`).
- Keep `main` current; work on branches and merge.
