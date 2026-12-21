# Dabr (دبر): Technical Design — DRAFT for review

_Drafted 2026-12-12 by the assistant, for Yahya's review. Based on decisions 1–45 in `claude/dabr-product-spec-decisions.md`. Nothing here is final until reviewed._

---

## 0. The one principle that shapes everything

**The AI talks; the engine calculates.**

- All prices, totals, rankings and splits come from a **deterministic basket engine** (normal code, same input → same output, testable).
- The AI (a large language model) does what it's good at: understanding messy Arabic/English lists, dialect, spelling and ambiguity; deciding what to ask; and writing the friend's reply **from the engine's structured result**.
- **The AI never produces a price or a total on its own.** Every number in a reply is checked against the engine's output before it's shown. A reply with a number the engine didn't produce is blocked and regenerated.

Why: a wrong price is the biggest trust risk (decisions 28, 45), and language models can confidently invent numbers. This split also makes the core logic testable and cheaper to run.

---

## 1. System overview

```
[Supermarket websites] [Flyers (PDF/images)]
          │                     │
          ▼                     ▼
   ┌─────────────── 2. Collection pipeline ───────────────┐
   │  collectors → raw snapshots → extraction → validation │
   └──────────────────────────┬────────────────────────────┘
                              ▼
   ┌──────── 3–5. Catalogue, matching, price records ──────┐
   │  canonical products · store listings · price history   │
   │  reference tables (amounts, synonyms, kinds, ...)      │
   └──────────────────────────┬────────────────────────────┘
                              ▼
   ┌───────────── 6. Basket engine (deterministic) ────────┐
   │  resolve → size choice → pricing+fees → value ranking  │
   │  → one-store vs split → freshness/stock → result JSON  │
   └──────────────────────────┬────────────────────────────┘
                              ▼
   ┌───────────── 7. AI conversation layer ────────────────┐
   │  understand list · ask/assume · call engine via tools  │
   │  · write friend reply · number check                    │
   └──────────────────────────┬────────────────────────────┘
                              ▼
        [iOS + Android app]   [Web: shared lists, web chat]
```

---

## 2. Price collection (decision 33: supermarket websites + flyers only in v1)

**Sources at launch** (decision 22 candidates; final list after a feasibility + legal check per source): Lulu, Al Othaim, Al Mazraa, Panda, Carrefour, Danube — their websites (including their own online store and delivery) and their flyers.

**Website collectors**
- One collector per store, reading public product listing pages (or the public data those pages load).
- Captures per listing: store product ID, name (as listed, Arabic and/or English), brand, size text, barcode if shown, category, price, regular/was price, offer text and terms, stock status, image URL, product page URL (for deep links), delivery area/fee info where published.
- **Rules:** follow each source's terms as cleared by the legal review; no getting around logins or technical blocks (decision 33); polite request rates.
- **Frequency (starting anchors, tuned with data):** full catalogue daily; fresh categories and offer pages several times a day; higher during Ramadan/Eid (decision 43).
- **Health monitoring:** if a collector fails or a store's layout changes, alert immediately and mark that store's prices as aging, so the freshness tiers (decision 28) take over automatically.

**Flyer collectors**
- Fetch flyers from each store's website/app pages when published.
- Extraction: PDF/image → AI vision model extracts product, size, price, offer terms, **valid-from / valid-to dates**, and whether it's in-store only.
- **Validation before use:** low-confidence extractions go to a human check queue; nothing expired is ever shown (decision 3).
- Flyer prices count as **in-store-valid** prices (decision 33's in-store rule).

**Channel tagging (decision 3, 33):** every price is tagged `online`, `in_store`, or `flyer`, plus the source and timestamp. In-store recommendations only use in-store-valid prices.

---

## 3. Product catalogue and normalization

**Canonical product** (one row per real product, shared across stores):
- brand, product kind (e.g. "fresh milk, full fat"), variant (e.g. "vitamin D added"), size value + unit, normalized unit (L, kg, piece, sheet, wash), pack count, category, **fresh vs long-life flag** (decision 24), store-brand flag, barcode(s).

**Store listing** (one row per product per store):
- link to canonical product (with **match confidence**, decision 45), store's own name/IDs/URL, channel availability (online / in-store).

**Normalization jobs**
- Parse size text ("1 لتر", "1L", "6×200ml", "حبة", "approx 1kg") into value + unit + pack count.
- If size is missing or doubtful → excluded from per-unit comparisons (decision 24).
- Category boundary: in-scope vs out-of-scope categories (decision 34).

---

## 4. Product matching (decision 45)

1. **Barcode match** → certain.
2. **No barcode:** candidate generation (same brand + compatible size + text similarity across Arabic/English names), then an AI judgment that returns **same / different / unsure + a confidence score** and the reason.
3. **Thresholds:** high → compared normally; medium → compared with a caution line if it decides a result; low → not linked.
4. **Human review queue:** prioritized by product popularity (top ~1,000 first) and by user "not the same product" reports.
5. Reviewed matches are locked and reused; they also become training examples for better matching.

**Status (2026-12-14): rule-based matcher v0 built** (`matcher/` in the repo). It parses brand, kind, size and pack count from messy English and Arabic names, groups the same product across stores, and gives each match high / medium / low. Extra strictness learned from the real Danube data: a listing that could be two different products of another store is left unmatched (ambiguous), and a name with two or more extra variant words is treated as a different product line. On the synthetic answer key: 100% of matches correct, 82% of true pairs found; every miss is a listing with no size. On real Danube data, 91% of listings are understood well enough to compare. The AI judgment step (point 2) comes with the AI layer, for the "unsure" cases only.

---

## 5. Price records and reference data

**Price record** (append-only; history kept from day one, decision 23):
listing ID · price · regular price · offer type and terms (multi-buy, member-only, bundle; decision 27) · channel · source · valid-from / valid-to (flyers) · collected-at · stock status · confidence.

**Freshness tiers (decision 28):** computed from collected-at and source type, with **tighter limits for fresh items** (decision 37) and during season mode (decision 43). Exact limits set once collection frequency is known.

**Reference tables (maintained, mostly one-time work then upkeep):**
| Table | Used by |
|---|---|
| Typical household amounts for ~100–150 fresh items | decision 37 |
| Per-person amounts for common items/dishes (rounded up) | decision 38 |
| Dish → typical ingredients (e.g. kabsa) | decisions 35, 38 |
| Normal household size range per product kind + common pack | decision 24 |
| Kind rules (fresh/frozen, cut, origin, variety) | decisions 7, 37 |
| Brand sensitivity per category (low / high / never-switch) | decision 26 |
| Generic brand names ("فاين", "نيدو", "بيبسي") | decision 26 |
| Spelling/nickname dictionary ("مرعي" = Almarai), grows from corrections | decision 36 |
| Category scope boundary | decision 34 |
| Seasonal staples (Ramadan, Eid) | decisions 38, 43 |
| Daily iftar times for Riyadh | decision 43 |

---

## 6. Basket engine (deterministic)

**Input:** a resolved list (each item = canonical product or product kind + brand constraint + quantity/size intent), user context (location, subscriptions, memberships, constraints like "only Panda", urgency cue), and current prices.

**Steps**
1. **Candidates per item per store:** same kind (decision 7); named brand respected (decisions 26, 39); in-scope only; quality gate (fresh enough, match confidence, stock).
2. **Size choice per store** (decisions 24, 27): long-life → best value per unit within the household range and ~2× cost cap; fresh → common pack; multi-buys as size options; occasion quantities may use bulk sizes (decision 38); user's learned sizes override defaults.
3. **Price what the user would actually pay** for that quantity (decision 27 rule 1); member prices only if member; free different items count as zero unless on the list.
4. **Channel costs:** online = items + delivery/service fees (minus fees if subscribed, decision 2); in-store = items only, with drive-time tier from the user's saved location (decisions 16, 17).
5. **Value ranking** (decision 25): each store's basket normalized to the same quantity per item; real totals kept for display; tie-break by lower real total (~3%).
6. **Missing items:** a store missing an item is costed with that item's best price elsewhere for ranking (decision 28), and shown as incomplete.
7. **Options computed:**
   - Best single store.
   - Best 2-store split (with ~6 stores there are only ~15 pairs, so every pair can be checked exactly: assign each item to the better store in the pair, add each store's fees/trip, keep the best). Channels can be mixed (decision 32).
   - "No tiny splits" filter (decision 32).
   - Best 3-store split, computed only to decide whether the friend should mention it (decision 32).
   - Fastest acceptable delivery option when relevant (decision 19, iftar-aware in Ramadan, decision 43).
8. **Opinion candidates:** the engine flags *possible* friend comments with their value (split worth it, cheaper brand, bigger size, multi-buy, far store worth the drive, aging price that decides the result, medium-confidence match that decides the result). The AI layer picks at most 1 (2 for big lists) for the chat; the rest become markers in the full list (decision 42).

**Output:** structured JSON: options with stores, items, sizes, real totals, value scores, per-unit prices, assumptions made, items not found, flags/caveats, opinion candidates. This is the only source of numbers for the reply.

**Testing:** a library of scenario test cases built from the 45 decisions (e.g. "milk with no size → common pack", "3-for-24 multi-buy, user needs 1 → priced at single price"). Every engine change must pass them.

---

## 7. AI conversation layer

**Status (2026-12-21): AI layer v0 built** (`ai/` in the repo; see `ai/README.md`). Implemented as a fixed three-step pipeline rather than a free tool-calling loop: (1) the model reads the message into a structured list (kind, brands, quantity, assume/ask/fix/conditional), with no prices; (2) the engine prices it and the result is packed as "facts" with every number written out; (3) the model writes the reply from the facts, and the number check rejects any number not in the facts or the user's message (rewrite up to 3 times, then a plain template). The engine gained "either brand" items ("تاج او مراعي", D50). A Supabase Edge Function `chat` holds the API key as a secret (written, not deployed). Benchmark script ready (`ai/eval/benchmark.ts`); model choice waits on its first run with the API key.

**Model choice:** to be decided by testing on real Saudi-dialect grocery messages (understanding + reply quality in light Saudi dialect, formal Arabic and English, decision 14). Run a small benchmark of real-style lists before choosing.

**How it works (tool calling):** the model doesn't see the database directly; it calls tools:
- `parse_list(text)` → items, quantities, notes, confidence per item (decisions 36, 42)
- `search_products(query, constraints)` → candidates with confidence
- `run_basket(resolved_list, context)` → engine result (section 6)
- `get_user_memory()` / `update_memory(fact | signal)` (decisions 18, 29)
- `report_price(...)`, `report_mismatch(...)` (decisions 28, 40, 45)

**Per message:**
1. Understand the message (list, question, small talk, out-of-scope; decisions 34, 35).
2. Resolve items; decide what to **assume** vs **ask** (decision 8; capped for long lists, decision 42); ask everything in one round with tap options.
3. Call the engine; show partial results immediately (decision 9).
4. Write the reply: friend tone, user's language/dialect (decisions 12–14), chatty vs short per user (decision 18), assumption line(s), at most 1–2 opinions, result card data.
5. **Number check:** every number in the reply must exist in the engine output; otherwise regenerate.

**Behaviour rules** (the decisions) live in a maintained system prompt plus worked examples per judgment area (decision 20's "principle + examples + anchors"), and are tested with a conversation test suite built from the scenarios.

**Cost control:** the engine does the heavy work in cheap code; the model handles language only; cache parsed lists and common lookups.

---

## 8. User memory (decisions 18, 29)

- **Facts** (kept until changed): saved location(s), free-delivery subscriptions, store memberships, "has a driver", household size if stated, regular store not covered (decision 41), city if outside Riyadh (decision 44).
- **Soft signals** with counts and recency: sizes chosen per item, brand loyalty per category, tips declined per item, chatty vs short, willingness to drive far, speed preference, what "fruits"/"لحم" meant. Promoted to a preference after ~3 consistent times; fades if contradicted (decision 18).
- **Past lists** for "same as last week" (decision 23).
- **Never stored:** purchases (unknown), health, diet, spending judgments.
- **User-visible:** "what do you know about me?", edit/delete/reset, and a settings screen (decision 29).

---

## 9. Location, distance and delivery

- Location stored as a point or a district centroid (decision 16).
- **Branch list** per chain in Riyadh (from store websites) with coordinates.
- **Drive time** from a maps provider, precomputed and cached per district × branch at typical times (Riyadh traffic varies by hour), not called live every message.
- **Store delivery coverage, fees, minimum order and slots** collected from each store's website where published; unknown coverage is said to be unknown (decision 44).

---

## 10. App and web (decisions 30, 31)

- **App:** iOS + Android from one cross-platform codebase. Chat with result cards; tapping a card opens the full list (per-store items, sizes, per-unit price, assumption markers, tip markers, checkboxes, store deep links, edit, WhatsApp share). Text input only in v1. A "last list" shortcut.
- **Web:** shared list pages (readable checklist with store links, no install needed), simple web chat, landing page.
- **Deep links:** per store, product-page link where the store supports it, otherwise the store's search for that product (decision 21). Checked store by store.
- **Stack (decided, decision 48):** **React Native (Expo) + TypeScript** for the app, and **Supabase** (Postgres database, auth, storage, server functions), the same stack as Mushafna. TypeScript across app, web pages and server code. Collectors and the engine run as backend services/scheduled jobs. Test Arabic right-to-left layout early.

---

## 11. Quality, feedback and operations

- **User reports:** "price was different / not there" (decision 28), "use my price" (decision 40), "not the same product" (decision 45). Shared data changes only after verification.
- **Spot checks:** a person regularly compares a sample of Dabr prices with the real websites/shelves, focused on the most-used products.
- **Dashboards:** freshness per source, collector failures, match review backlog, report rates per store, requested stores/cities (decisions 41, 44), questions-asked rate (are we annoying people?).
- **Demand tracking** for new stores and cities.

---

## 12. Privacy and legal

- Saudi Personal Data Protection Law (PDPL): data minimization (decision 29), clear privacy policy, user deletion, and a decision on where data is hosted (check data-residency requirements with a lawyer).
- Legal review of price collection per source before launch (decision 33).
- Analytics on link taps is a weak learning signal (decision 24); disclose it in the privacy policy.

---

## 13. Build order (updated per decision 47)

1. *(Done: Danube real, 559 listings; Carrefour, LuLu and an Othaim flyer synthetic.)* **Test slice:** a real, messy snapshot of 2–3 stores (~300–500 products), plus deliberate edge cases. **In parallel:** data feasibility + legal check for all 6 candidate stores.
2. **Engine** with the scenario test library. *(Done: engine v0, 30 tests.)*
2a. **Matching** v0 on the test slice. *(Done 2026-12-14: see section 4 status and `data/test-slice/reports/matching-report.md`.)*
3. *(v0 built 2026-12-21; benchmark run pending the API key.)* **AI layer** + Arabic dialect benchmark to pick the model; test with real lists from family and friends.
4. **App + shared list pages** (React Native/Expo, decision 48).
5. **Scale data:** collectors for all feasible stores, price history running, reference tables completed, human review of top products.
6. **Soft launch** (small group), then main launch — possibly timed before Ramadan 2027 (decision 43 note).

---

## 14. Open technical questions for review

1. ~~Core principle in section 0~~ → confirmed (decision 46).
2. ~~Stack~~ → React Native (Expo) + TypeScript + Supabase (decision 48).
2b. Build order changed: start with a real, messy test slice (2–3 stores, ~300–500 products) to prove the engine + AI first, with a data feasibility check in parallel (decision 47).
3. AI model: choose by benchmark on Saudi-dialect lists.
4. Collection frequency per source and the exact freshness limits (depends on what each site allows).
5. Maps provider for drive times.
6. Team: who builds collectors/engine/app, and who does match review and spot checks.
7. Hosting location for user data (PDPL).
