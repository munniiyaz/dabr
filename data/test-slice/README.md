# Test slice [D47, D49]

Data for building and testing the engine and the AI before full data collection.

| File | What | Real or synthetic |
|---|---|---|
| `listings/danube.json` | **559 Danube listings** captured from danube.sa on 2026-12-14 in a normal browser (delivery location Al Malqa, Riyadh), filtered to weekly-list items. Founder confirmed Danube is OK with this. | **Real** |
| `raw/danube-2026-12-14.txt` | The raw capture, line by line, as read from the pages | **Real** |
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

## What the real Danube data showed (worth knowing)
- **No barcodes** on listing pages, so matching has to rely on names (D45).
- **About a quarter of listings were on offer** (was/now prices) on the capture day.
- **Messy names and data, for real:** sizes repeated ("1.2 L 1.2L"), typos ("Potatoe", "Daipers", "Kernal", "Meduim"), counts glued to words ("100Tea Bags", "16+4Rolls"), multipacks written as "2*1.5L" or "10*1200g", produce sold per kg *and* in trays of 700–900 g, and one listing whose product link points to a different product (a sunflower oil linking to a cereal page).
- **Fresh chicken (chilled) was out of stock online** for the whole category at that location, so chicken comes from search results instead.
- **Some "milk" or "laban" sizes are store-specific** (1.2 L, 1.3 L, 1.4 L, 2.9 L), so per-unit comparison (D24) matters.

## Regenerate
```
node data/test-slice/synthetic/generate.ts
node data/test-slice/raw/convert-danube.ts
```
Output is deterministic (same files every run).

## Listing format
See `RawListing` in `synthetic/generate.ts`. Money in halalas. A listing is what the store shows; turning listings into canonical products (matching, D45) is the next step and is scored against `truth/`.
