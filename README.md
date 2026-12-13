# Dabr (دبر)

A chat-based AI grocery shopping assistant for Riyadh. Tell it what you need — one product or a whole list — and it compares supermarket prices (including offers and delivery fees), works out the best way to buy, and explains it like a friend who already looked everything up.

**دبر** is a Najdi word for someone smart and resourceful with money: who knows where and when to spend, what's worth it, and where the good deals are.

## Status
Early build. Product spec complete; building the basket engine first, then a real test slice of store data, then the AI layer and the app.

## Repo layout
| Path | What |
|---|---|
| `docs/` | Product spec, decision log, technical design, store feasibility check |
| `engine/` | The deterministic basket engine (pure TypeScript, no dependencies) and its tests |

## Run the engine tests
Requires Node 22.18 or newer.
```
npm test
```

See `CLAUDE.md` for the rules any contributor (human or AI) must follow.
