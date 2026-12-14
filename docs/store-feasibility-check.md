# Dabr — Store feasibility check (first pass)

_2026-12-13, terms check added 2026-12-14. Desk research from public web pages (store websites, FAQs, app store listings, news). Purpose: decide which stores can be v1 sources under decision 33 (supermarket websites + flyers only) and pick 2–3 for the test slice (decision 47). **Not yet checked:** each site's terms of use and robots rules (part of the legal review), and how each site loads its data technically._

## Summary

| Chain | Own online store with public prices? | Own delivery in Riyadh? | Flyers / offers | v1 source type | Fit for test slice |
|---|---|---|---|---|---|
| **Carrefour** | **Yes** — full catalogue on carrefourksa.com (30,000+ items) | **Yes** — scheduled, 60-min express, 30-min "Minutes"; free delivery over SAR 200 | Weekly offers pages on the site | Website (online prices) | **Excellent** |
| **LuLu** | **Yes** — gcc.luluhypermarket.com/en-sa with prices and was/now prices | **Yes** — online delivery; "Lulu Minutes" ultra-fast launched in Riyadh 2026 | Offers/deals pages on the site | Website (online prices) | **Excellent** (cheap end) |
| **Danube** | **Yes** — danube.sa | **Yes** — Danube Online (min order SAR 75, fixed delivery fee) + Danube Express (min SAR 30) | Weekly leaflet browsable in app/site; some leaflet items are store-only | Website — **and FAQ says online prices = store prices** (plus online-only promos) | **Very good** (premium end) |
| **Panda** | **To verify** — ordering via the Panda app (personal shopper picks from store); a website exists (panda.com.sa) but whether it lists products with prices is unconfirmed | Yes, via app, in Riyadh | Weekly offers (to locate) | Possibly **app-only** → under decision 33, flyers only unless the website lists prices | To verify |
| **Al Othaim** | **No** — no own online store; FAQ: "no delivery service via Al-Othaim Markets" | No (sold via third-party apps, Amazon.sa, noon, AliExpress) | **Yes** — offers published (linktr.ee/alothaimoffers and an offers page) | **Flyers only** (in-store prices) | Flyers part of the slice only |
| **Al Mazraa (Farm)** | No website store found; **FarmGO app** with weekly offers and "Monday half-price" | Via app | Weekly offers | Flyers / app | **Low priority**: HQ in Dammam; Riyadh presence looks small (5th Riyadh branch opened 2017) |

## What this means

1. **Three chains are strong website sources right now: Carrefour, LuLu and Danube.** All have public product pages with prices, sizes and offers, and their own delivery in Riyadh. Carrefour's pages already show what the engine needs: pack size, origin, per-kg price for fresh items, was/now price, offer end time, stock status, and delivery fee threshold.
2. **Danube is especially useful for the in-store rule (decision 33):** its FAQ says online prices are the same as in stores, so its prices can count as in-store-valid (except online-only promotions).
3. **The cheap end has a gap.** Othaim (one of the cheapest chains in the Argaam survey) has no online store, so in v1 it can only come in through **flyers**, as in-store prices. LuLu covers the cheap end online.
4. **Panda needs one more check:** whether panda.com.sa lists products and prices publicly. If prices are app-only, Panda is flyers-only in v1 (decision 33 excludes app collection).
5. **Al Mazraa** looks weak in Riyadh; suggest dropping it from the launch candidates unless its Riyadh branch count proves bigger.
6. **Third-party note (not used in v1):** Othaim is sold on Amazon.sa, noon and AliExpress; LuLu on HungerStation. Flyer aggregator sites (e.g. ClicFlyer) also exist. All excluded in v1 by decision 33.

## Recommendation for the test slice (decision 47)
**Carrefour + LuLu + Danube**, ~300–500 products from their websites (messy, as-is), plus **a sample of Othaim flyer items** to test the flyer / in-store path.
- Covers the cheap end (LuLu), the middle (Carrefour) and the premium end (Danube).
- All three have real online delivery, so delivery fees, speed and splits can be tested.
- Othaim flyer items test the in-store rule and flyer validity dates.


## Terms of use check (2026-12-14) — important

Read from each store's own terms pages. Not legal advice; a Saudi lawyer should confirm.

| Store | What the terms say | Effect |
|---|---|---|
| **Carrefour KSA** | Users agree not to use any engine, software, tool or agent to access the site, **explicitly including spiders, robots and intelligent agents**. Any use of the site or its contents, **including copying or storing** it in whole or part, other than for **personal, non-commercial use**, is prohibited without permission. | **Automated collection is prohibited.** Copying prices into a commercial product needs Carrefour's permission. |
| **LuLu KSA** | Site provided **for personal use**. Content protected by copyright, trademarks and **database rights**; copying, reproducing or using the content for **commercial purposes needs written permission**. No explicit anti-robot clause found, but users may not circumvent technical measures. | **Commercial reuse of their data needs written permission.** |
| **Danube** | Terms page not found yet. | Unknown — to check. |

**Conclusion:** under decision 33 (follow each source's terms; no getting around them), Dabr cannot collect prices from Carrefour's or LuLu's websites — automatically or by copying for the test slice — without their permission. This affects the v1 data plan, not only the test slice. Options are being discussed with the founder (permission/partnerships, flyers, in-store observation, synthetic test data, lawyer's opinion).

Sources: Carrefour KSA terms (carrefourksa.com/mafsau/en/helpcenter/topics/223?articleId=4385); LuLu KSA terms (gcc.luluhypermarket.com/ar-sa/termsAndConditions-sa/).

## Still to do
- Legal review: terms of use and robots rules for Carrefour, LuLu and Danube (before any automated collection).
- Check panda.com.sa for public product prices.
- Check how each site loads prices (page HTML vs data loaded by the page), to size the collector work.
- Find where each chain publishes its weekly flyer (Panda, Othaim, Carrefour, LuLu, Danube).

## Sources
- Carrefour KSA product and help pages (carrefourksa.com), e.g. product pages showing pack size, price incl. VAT, per-kg pricing, offer end time, "Free delivery on SAR 200"; help center delivery hours.
- LuLu KSA online store (gcc.luluhypermarket.com/en-sa); Arab News / Saudi Gazette on "LuLu 2.0" and "Lulu Minutes" (2026).
- Danube FAQ (danube.sa/en/pages/faqs): online prices same as stores, min order SAR 75 / SAR 30 Express, fixed delivery fee, leaflet in app.
- Othaim FAQ (othaimmarkets.com/en/faq): no own delivery; offers via linktr.ee/alothaimoffers. Arab News / Gulf News on Amazon.sa partnership (Oct 2025).
- Panda app listing (App Store): ordering via app, delivery in Riyadh.
- FarmGO app listing; Al Eqtisadiah (2017) on Al Mazraa's 5th Riyadh branch.
