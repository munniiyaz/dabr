# Test slice [D47, D49]

Data for building and testing the engine and the AI before full data collection.

| File | What | Real or synthetic |
|---|---|---|
| `listings/danube.json` | Danube listings captured from danube.sa (founder confirmed Danube is OK with this, 2026-12-14) | **Real** (to be added) |
| `listings/carrefour.synthetic.json` | Listings in the style of Carrefour KSA's website | **Synthetic — invented prices** |
| `listings/lulu.synthetic.json` | Listings in the style of LuLu KSA's website | **Synthetic — invented prices** |
| `listings/othaim-flyer.synthetic.json` | A weekly flyer in the style of Othaim's (Arabic, in-store prices, validity dates) | **Synthetic — invented prices** |
| `truth/synthetic-truth.json` | Ground truth: which real product each synthetic listing is. **The matcher must never read this**; it's only for scoring. | — |

## Why some data is synthetic
Carrefour's and LuLu's terms prohibit copying or storing their content for commercial use without permission, and Carrefour's prohibits automated agents (see `docs/store-feasibility-check.md`). Until they give permission, their listings are generated in their website's style with invented prices. Brands and pack sizes are real; prices are not.

## Built-in messiness (on purpose)
- Sizes inside the name, in a separate field, or missing entirely
- Duplicate-word typos ("Fresh Fresh Milk")
- Loose produce priced per kg, or per 500 g pack, with "Approx N pieces/Kg"
- Offers with countdowns, was/now prices, loyalty-member prices, multi-buys ("Buy 2 Get 1 Free", "2 for SAR …")
- Out-of-stock items and an older capture date (aging prices)
- Store brands only sold in one store
- Arabic-only flyer names with Arabic-Indic digits, sizes sometimes missing from the text

## Regenerate
```
node data/test-slice/synthetic/generate.ts
```
Output is deterministic (same files every run).

## Listing format
See `RawListing` in `synthetic/generate.ts`. Money in halalas. A listing is what the store shows; turning listings into canonical products (matching, D45) is the next step and is scored against `truth/`.
