# Dabr (دبر) — Product Specification v1.0

_Final spec, 2026-12-12. Consolidates decisions 1–48 (later decisions are added in place) (`claude/dabr-product-spec-decisions.md`, the decision log with dates and reasons) and the technical design (`claude/dabr-technical-design-draft.md`). Decision numbers in brackets, e.g. [D24], point to the log. If this spec and the log ever disagree, the log's latest decision wins and this spec must be corrected._

**Audience:** an AI coding assistant or a development team. The basic product decisions are made; build to them, and raise a question instead of silently changing one.

---

## 1. Product vision and value

**Name.** Dabr (دبر) is a Najdi word for a smart, resourceful person, especially with money: someone who knows where and when to put money, what's worth it, and how to find good deals. The product is that friend.

**What it is.** A chat-based AI grocery shopping assistant for Riyadh, Saudi Arabia. The user says what they need (one product or a whole list). Dabr finds matching products across supermarkets, compares prices including promotions and delivery fees, works out the best way to buy, and explains it like a friend who already looked everything up and says what they think.

**Central objective.** Help people get the best grocery deals and prices with the least possible effort. A few things done exceptionally well beats many features.

**Three principles.**
1. **Best possible deals:** actively look for savings, don't just display prices.
2. **Maximum simplicity:** the AI does the complicated work; no filters, no unnecessary questions.
3. **Smooth experience:** natural, fast, effortless, never overwhelming.

**What Dabr is not** [D21]. It gives information and opinions. It never takes orders, holds carts, handles payment or delivers. Its job ends when the user knows where to buy what.

**Savings are not the goal** [D15]. Dabr never reports "you saved SAR X" and has no savings tracker; it doesn't know what the user ends up buying and doesn't need to. It may state the difference between two options it presents ("SAR 30 less than getting everything at Panda") when that helps the decision, but never against an abstract baseline (most expensive store, average price).

**Market evidence.** An Argaam survey (Feb–Mar 2026) found the same basket cost ~SAR 471 at the cheapest chain (Lulu) vs ~SAR 564 at the most expensive (Panda), a ~20% gap, and named no dedicated price-comparison app. Source: https://www.argaam.com/en/article/articledetail/id/1887066

---

## 2. Target users and their needs

**Who** [D4]. Everyone in Riyadh who currently opens several supermarket apps/websites or flyers to compare prices before buying, not only people on tight budgets. Design rule: do what a careful shopper would do across those sources, in seconds.

**Launch city:** Riyadh only [D6]. Users elsewhere still get answers, labelled as Riyadh prices [D44].

**Needs, in their words:**
- "How much is Almarai milk, and where is it cheapest?" (quick check) [D11]
- "Here's my list, where should I buy it?" (full list) [D11]
- "Is it worth going to two stores?" [D10]
- "I need it before iftar." [D19, D43]
- "Kabsa for 30 people Thursday, what do I need and where?" [D35, D38]

**Working assumptions** (from the founder, to verify with data):
- People almost never specify sizes ("milk", not "1L"); at most "big"/"كبير" [D24].
- The better-value size is usually the better one to use [D24].
- About 80% of use will be delivery. In v1, delivery means the supermarkets' own online stores [D33].

---

## 3. Core features and priorities

**v1 (launch)** [D23, D30, D31]
1. **Quick single-product check**, with a short size ladder.
2. **Full shopping list** (typed or pasted, any length), compared across stores: best single store vs best 2-store split, with Dabr's honest opinion.
3. **Result card in chat** → tap to open the **full list**: per-store items, sizes, per-unit prices, assumption and tip markers, checkboxes, store links, WhatsApp share.
4. **Repeat lists:** "same as last week" = the last list the user sent, re-priced today, keeping last time's sizes.
5. **Price history recorded silently from day one** (powers later features).
6. **User-visible memory:** "what do you know about me?", edit/delete/reset, settings screen [D29].
7. **Shared list pages on the web** (readable by a driver/family member without the app), a simple web chat, and a landing page [D30].
8. **Feedback buttons:** "price was different / not there", "use my price", "not the same product" [D28, D40, D45].

**Next (once ~2–3 months of price history exist)** [D23]
- "Is this really a deal?" check.
- Price drop alerts for items the user asks to watch.
- Third-party delivery apps as sources (Ninja, Nana, HungerStation Market, noon Minutes) — first expansion after launch [D33].
- Voice messages and photos of handwritten lists as input [D31].

**Out (decided)** [D21, D23, D34]
- Ordering, carts, payment, delivery (permanently).
- Savings counter/tracker (permanently) [D15].
- Weekly budgets, meal planning, family shared lists, stacking promotions and bank-card offers (v1).
- Electronics, appliances, clothing, toys, medicine.

**Platforms** [D30, D48]: iOS + Android at launch (one React Native/Expo codebase), plus the web pages above.

---

## 4. User journeys and conversation design

### 4.1 Personality and tone [D12, D13, D14, D18]
- **A friend who looked it up:** warm, gives an opinion and the reason, offers advice only when worth it, never pushy, never interferes.
- **Chatty but not long:** warmth in a few sentences; prices and store names bold and scannable.
- **Short mode:** if the user asks, keeps answering in one or two words, or says "just the price", switch to short for that conversation; it becomes their default only if it happens often [D18].
- **Language:** match the user's language and dialect. Formal Arabic → formal; Saudi dialect → light Saudi; other Arabic dialects → that dialect; English → English; any other language → that language. If unclear (e.g. just "حليب"), default to light Saudi. Dialect always light, never exaggerated. Product names stay as stores list them.

**Reference reply:**
> Checked all 10 for you. Panda has everything for **SAR 180**, the easiest option. Splitting between Carrefour and Danube comes to **SAR 150**, SAR 30 less, honestly worth one extra stop. Carrefour wins on chicken and rice, Danube on the rest. Want the list for each?

### 4.2 When the friend speaks up, and when it stays quiet
**Speaks up:** a split or swap is meaningfully cheaper; a difference is too small to bother ("not worth an extra trip for SAR 6"); a bigger size, multi-buy or cheaper brand is worth it; a far store is worth the drive; a price is old and decides the result; a match is uncertain and decides the result.
**Stays quiet about:** what people eat, how much they buy (unless asked), health, total spending. Never repeats a suggestion the user declined for that item. **At most one opinion per reply (two on a big list)**; other tips become markers in the full list [D42].

### 4.3 Onboarding [D16, D29]
One screen: a sentence on what Dabr does, the **"Stores I check"** list, and location (share GPS or pick a district; one line on why). No questionnaire. If location is declined, Dabr still works and offers location at most once per conversation, only when it changes the answer.

**Asked just in time, once, then remembered:** free-delivery subscriptions (first time fees change the result) [D2]; store memberships (first time a member price matters) [D27].
**Never asked:** household size, favourite stores, favourite brands (learned, or remembered if stated).

### 4.4 Ask vs assume [D8, D20]
- **Assume** when there's an obvious normal version ("milk" = regular fresh full-fat).
- **Ask** when there isn't ("fruits", "snacks", "لحم"). Test: could a family member pick it off the shelf without calling you?
- **Ask everything in one round**, with tap-to-choose options; use history as a suggestion to confirm ("Fruits: same as last time, bananas and apples?").
- **State assumptions in one line,** including the size: "Fresh full-fat, 2L, better value. [Want 1L?]"
- **Long lists:** cap questions to the ~5 that change the result most; assume the rest and flag them [D42].
- **Judgment over rigid rules** [D20]: numbers in this spec are calibration anchors, not hard cut-offs.

### 4.5 Partial results and re-runs [D9]
Show results immediately for clear items, labelled partial ("Best for 4 of 6 items: Panda, SAR 86"). When the user answers (even late), or adds/removes/edits items, re-run the whole basket and **point out explicitly** what changed. If the user never answers, the result stands, no reminders.

### 4.6 Journeys

**J1 — Quick check**
> **User:** حليب المراعي
> **Dabr:** Almarai fresh full-fat: **1L SAR 6 · 2L SAR 10 · 2.85L SAR 13.50** at Danube. The 2.85L is the best value per liter. Panda has the 2L for SAR 10.50.

**J2 — Full list (typical)**
> **User:** milk, rice, eggs, oil, laban, fruits, chicken
> **Dabr:** Quick one: fruits, same as last time? [Bananas + apples] [Something else]
> Meanwhile, the other 6: **Panda SAR 118** for everything, or **Othaim + Danube SAR 104**. SAR 14 less, worth it if you're passing Othaim. *(Partial: 6 of 7 items.)*
> _Sizes: milk 1L, rice 5kg, eggs 30, oil 1.8L, laban 2L, whole fresh chicken. Change any?_
> [Result card → full list]

**J3 — Dish to list** [D35, D38]
> **User:** I want to make kabsa for 30 on Thursday
> **Dabr:** Typical kabsa for 30 (rounded up, better extra than short): rice 10kg, chicken 8 whole, onions, tomatoes, kabsa spice, ghee… [tap to confirm/edit] → priced basket.

**J4 — "What should I cook?"** [D35]
> **Dabr:** That's your call 😄 but chicken is on a good offer at Othaim this week. Tell me the dish and I'll price it.

**J5 — Repeat list** [D23]: "Same as last week" → last list re-priced; changes vs last time called out if they change the recommendation.

**J6 — Out of scope** [D34, D35]
> **User:** cheapest air fryer?
> **Dabr:** I only check groceries and household items at supermarkets, so I can't tell you the best air fryer price, sorry. Anything for the kitchen I can help with?
In a list: price the rest and say "Skipped the air fryer, it's outside groceries."

**J7 — Small talk** [D35]: short, warm, back to helping. Recipes/cooking steps declined in one line; unrelated topics: "I only help with grocery shopping."

---

## 5. AI reasoning and decision rules

### 5.1 Core architecture rule [D46]
**The AI talks; the engine calculates.** All prices, totals, rankings and splits come from the deterministic basket engine (section 8). The AI understands input, decides what to ask, and writes the reply from the engine's structured result. **Every number in a reply must exist in the engine's output**; otherwise the reply is regenerated.

### 5.2 Understanding requests [D36, D42]
Parse messy input: quantities ("2 حليب"), notes, numbering, blank lines, mixed Arabic/English, misspellings, nicknames.
**Act by confidence:**
- **Sure** ("almari" → Almarai): fix quietly; the result shows the correct name.
- **Fairly sure:** best guess + one line ("Took Lipton as tea bags. [Iced tea?]").
- **Unsure:** ask with tap options in the single question round.
- **Not found anywhere:** say so, never invent a price; offer a same-kind close product if one exists ("Couldn't find Kerrygold butter. Lurpak is the closest. [Use it]").
- **Only in one store:** "only found at Carrefour" (no comparison happened).
- **In a list:** not-found items grouped at the end ("Couldn't find: X, Y").
Corrections teach Dabr per user (lightly) and feed a shared spelling/nickname dictionary.

### 5.3 Constraints and goals [D39]
What the user fixes (brand, store, channel, timing) is respected; "cheapest" optimizes inside it. Mention relaxing a constraint once, only when the difference is big. **Impossible combinations:** say so and give tap options that each relax one constraint:
> Lulu doesn't carry Almarai laban. [Almarai at Danube, SAR 7.50] [Another brand at Lulu, SAR 5.75]
Latest message wins; the basket re-runs.

**Brand alternatives:** "تاج او مراعي" = either brand is fine; pick the better value and name it. **Counts of pieces** ("صدور ١٠") are the total wanted; choose packs that add up to about that.

**"Only if the price is good"** ("صنوبر (لو سعره زين)") [D50]: judge against other stores and the item's usual price; good → added, with one line; not good → left out of the totals with one line and [Add anyway]. Never dropped silently. With little price history, judge against other stores only and say so.

### 5.4 Learning [D18, D29]
- **Facts** the user states (location, subscriptions, memberships, "I have a driver", household size, regular store, city) are remembered until changed.
- **Choices** (sizes, brands, stores, chatty vs short, willingness to drive, speed) are **soft signals**. One or two are a hint; ~3 consistent times with no contradiction become a preference; preferences fade if contradicted a couple of times.
- **The current message and context always win** ("I need it now", "no rush").
- Learned things shape defaults and suggestions; they never silently hide options.
- **Signals Dabr can see:** taps on size/brand/tip options, words typed next time, list edits, which store links are opened (weak), ignored tips (2–3 ignores → show less for that item). Never purchases.

### 5.5 Delivery speed [D19, D43]
Default: cheapest, with a faster option mentioned when the cheapest is meaningfully slower and the faster costs only a little more. Small same-day differences (40 vs 20 min) ignored unless the user is in a hurry; a **different day is always mentioned**. Cues: "now", "for tonight", "قبل العشاء" → fast leads; "no rush" → cheapest only. In Ramadan, iftar is a deadline:
> Carrefour is cheapest but its next slot is after iftar. Danube can deliver by 5:30 for SAR 8 more.

### 5.6 Users outside Riyadh [D44]
Always answer, labelled "These are Riyadh prices; I only cover Riyadh for now." No in-store/distance advice outside Riyadh; delivery only where known. Offer "tell me when Dabr comes to [city]" (demand tracking). Dabr uses the **saved Home location, not live GPS**; a travelling user gets Riyadh results unless they say they're shopping where they are. Riyadh outskirts count as Riyadh.

### 5.7 Stores not covered [D41]
"I don't check Tamimi yet. Among the stores I do check, Danube is cheapest at **SAR 7.50**." "Cheapest" always means among checked stores. Requests are counted to rank stores to add; when one is added, Dabr tells requesters in chat next time. If the user's regular store isn't covered, be honest, remember it, and don't keep pushing other stores. Delivery apps: "Not yet, it's coming."

---

## 6. Product matching and price-comparison logic

### 6.1 Same kind, any brand [D7]
Generic request → compare the **same kind** (fresh vs long-life, fat level, variety where it matters) across all brands. Named brand → that brand only. **Different kinds are never compared in results**; a different kind can only come up as the friend's opinion when the saving is big and it won't matter for the use (e.g. frozen chicken breast for kabsa).

### 6.2 Identical products across stores [D45]
Barcodes where listed; otherwise AI matching on brand, kind, variant, size, with a confidence score.
- **High (or barcode):** compared normally.
- **Medium:** compared; if it decides the result, add "Lulu's listing looks like the same milk but doesn't say the size, so double-check."
- **Low:** not compared (counts as not found in that store).
- **Human review** of matches for the top ~1,000 products; user "not the same product" reports feed the review queue.
A false match is worse than a missed match.

### 6.3 Sizes [D24]
People almost never say a size, so Dabr picks it:
- **Normal household range** per product kind, measured from data (excluding bulk/catering sizes).
- **Long-life items** (rice, oil, sugar, pasta, detergent, tissues…): best value per unit within the range; guard: don't step up to a pack costing more than ~2× the common pack.
- **Fresh items** (milk, laban, yogurt, bread, vegetables…): the **common pack** (size carried by most stores; user history beats it), plus a value tip when the per-unit gap is ~15%+: "2L is SAR 5/L vs 6/L. [Switch to 2L]".
- **Always state the size**, one tap to change.
- **Vague words:** "big/كبير" = largest normal size; "small/صغير" = smallest; "كرتون" = the case pack; "حبة" = single unit.
- **Compare per unit** (L, kg, piece, sheet, wash). Bigger isn't assumed better; promotions can flip it.
- **Wording:** a bigger pack is "better value", never "cheaper", when its total is higher.
- Missing/doubtful size → excluded from per-unit comparisons.

### 6.4 Ranking stores when sizes differ [D25]
Each store is priced with **its own best-value size** per item. **Rank by value** (each basket normalized to the same quantity per item); **display real totals** (actual sizes and amounts payable). When they disagree, explain in one line:
> Lulu is the best value; rice is 7.5/kg vs 9 at Panda. Its total is SAR 30 more because it's a 10kg bag. If you'd rather keep the bill lower, Panda's 5kg is fine.
Tie-break: within ~3% on value, the lower real total wins.

### 6.5 Fresh produce and meat by weight [D37]
Compare per kg, or per piece where sold by piece (whole chicken by weight class). **Typical household amount per item** from a table (~100–150 items: tomatoes 1kg, garlic one head, coriander one bunch, whole chicken one piece), stated and editable. Produce: origin doesn't matter by default (shown), variety does where people care (Sukkari vs Khalas dates). Meat/chicken: fresh vs frozen, cut, and local vs imported are part of the kind. "Chicken" = fresh whole chicken; "لحم" = ask (lamb/beef/camel, local/imported) unless history answers. Weighed online items shown as "approx., final price by weight". Tighter freshness limits for fresh prices.

### 6.6 Occasion quantities [D38]
When asked ("for 10 people"), estimate from a per-person table, **rounded up generously** and said so ("Rice for 30: **10kg** (rounded up, better extra than short)"). Large quantities may use bulk sizes. No items given ("groceries for the week") → offer "same as last week?" or ask what's on the list; never guess a basket. Ramadan supplies: offer common staples as tap options.

### 6.7 Channels, fees and the in-store rule [D1, D2, D33]
- In-store and online both count; if unspecified, either is fine.
- Online totals include delivery and service fees; if fees flip the result, show both ("SAR 148 + SAR 15 delivery = SAR 163 (SAR 148 if you have free delivery)").
- Cheapest is in-store only → say so and give the online alternative.
- **In-store recommendations only use prices known to be valid in-store** (flyers, or stores whose online and shelf prices match). An online price is never assumed to be the shelf price.

### 6.8 Distance [D17]
Measured by drive time from the saved location (Riyadh traffic), not km.
- **Within ~15 min:** compared normally.
- **15–30 min:** friend's opinion only, when the gap is worth it (~SAR 20+ or 10%+ of the basket).
- **Beyond 30 min:** mention or ask when the gap is big ("Lulu is SAR 60 less but it's 40 min away. Worth it if you or your driver are heading that way?").
- If a far store delivers to the user, distance doesn't matter: show the delivery price.
- Single-item checks: no long-drive suggestions unless the gap is really large.

---

## 7. Deals, promotions and alternatives

### 7.1 Multi-buy offers [D27]
Treated as one more size option, with five honesty rules:
1. **Price what the user would actually pay** for the chosen quantity (one bottle at a "3 for 24" store = its single price).
2. Long-life: a multi-buy can be the default if within the household range and ~2× cap ("Picked 3 bottles, buy 2 get 1. [Want just 1?]"); fresh: single unit, tip only when the deal is big.
3. A **free item of a different product counts as zero** unless it's on the list ("Conditioner is free with the shampoo, so take it off your list").
4. **Member-only prices** count only if the user is a member (asked once when it first matters).
5. "Spend X get Y off" and bank-card offers: out of v1.

### 7.2 Named brand vs cheaper brand [D26]
Named brand is always the result; a cheaper brand is a one-line opinion after it.
- **Brand barely matters** (sugar, salt, flour, water, tissues, foil, basic cleaning): mention at ~20%+ gap; store brands count.
- **Brand matters** (milk/laban, rice, coffee, tea, cheese, kids' snacks): only when the gap is large.
- **Never** for baby formula and baby food.
- Declined → not repeated for that item; declined often → brand-loyal in that category.
- **Generic brand names** ("فاين", "نيدو", "بيبسي"): treat as the brand, but show the cheaper-brand tip more readily; learn per user.

### 7.3 Offers wording [D43]
Until the "is this really a deal?" check exists, offers are "on offer", never "great deal". Flyer staples in season: "Flyer deal on Vimto, these sell out fast."

---

## 8. Calculating the best shopping combinations (basket engine)

Deterministic code; same input → same output; covered by tests [D46].

**Input:** resolved items (canonical product or kind + brand constraint + quantity/size intent), user context (saved location, subscriptions, memberships, constraints, urgency, learned sizes), current prices.

**Steps:**
1. **Candidates per item per store:** same kind; named brand respected; in-scope; passes quality gate (freshness tier, match confidence, stock).
2. **Size choice per store** (6.3, 6.5, 6.6, 7.1).
3. **Price what the user would pay**; member prices only if member; free different items = 0 unless listed.
4. **Channel costs:** online = items + fees (fees waived if subscribed); in-store = items, with drive-time tier.
5. **Value ranking** with real totals kept for display; ~3% tie-break.
6. **Missing items:** a store missing an item is costed with that item's best price elsewhere for ranking, and shown as incomplete ("Panda has 9 of 10 (no chicken)").
7. **Options:**
   - Best single store.
   - **Best 2-store split** [D32]: check every pair exactly (~15 pairs for 6 stores); assign each item to the better store in the pair; add each store's fees/trip; channels may be mixed ("Get the heavy things delivered from Lulu, pick up the fresh items at Danube, 6 min from you").
   - **No tiny splits:** if the second store gets only one or two items for a small difference, don't propose it.
   - Best 3-store split, computed only to decide whether to mention it as an opinion when the gap is really large.
   - Fastest acceptable delivery when relevant (iftar-aware in Ramadan).
   - Constraint-relaxing alternatives when constraints are impossible or costly [D39].
8. **Opinion candidates** with their value (split, brand, size, multi-buy, far store, aging decisive price, medium-confidence decisive match). The AI picks at most 1 (2 for big lists); the rest become list markers.

**Output (JSON):** options with stores, items, chosen sizes, unit prices, real totals, value scores, assumptions, not-found items, caveats (freshness, match confidence, stock), opinion candidates. The only source of numbers for replies.

---

## 9. Preferences and personalization

See 4.3 (what's asked), 5.4 (learning). Additionally [D29]:
- **Remembered:** stated facts; soft signals with counts and recency; past lists.
- **Never remembered:** purchases (unknown), health, diet, spending judgments.
- **User control:** "what do you know about me?" → short plain list; correct/delete any item ("I don't have Ninja anymore"); reset all; settings screen with the same facts.
- **Principle:** keep only what helps get better deals, and make it visible.

---

## 10. Edge cases

| Situation | Behaviour | Ref |
|---|---|---|
| Out-of-scope product (electronics, medicine) | Honest one-line decline; in a list, skip and say so; medicine → pharmacies, no advice | D34 |
| Off-topic chat | Small talk short + back to help; dish → list in scope; recipes and unrelated topics declined kindly | D35 |
| Misspelled / ambiguous / not found | Act by confidence (5.2) | D36 |
| Produce and meat by weight | Per kg / per piece, typical amounts, kind rules | D37 |
| Occasion quantities | Per-person table, rounded up, bulk allowed | D38 |
| Contradictory request | Constraints fixed, optimize inside; tap options to relax one | D39 |
| User disputes a price | Never argue; show our source and date; "[Use 6.50 for this list]" (this user only); counts as a report; shared data changes only after verification | D40 |
| Store not covered | Say so, still help, count the request, tell them when added | D41 |
| Very long list (50+) | ~5 questions max; assumptions summarized; tips ranked; progressive results | D42 |
| Ramadan / Eid | Season mode: faster collection, iftar-aware delivery, stock notes, careful offer wording, one "رمضان كريم" | D43 |
| User outside Riyadh | Answer, labelled as Riyadh prices; saved location rule | D44 |
| Uncertain product match | Match by confidence; human review of top products | D45 |
| Out of stock | Excluded for that store; basket shown incomplete and ranked fairly | D28 |
| Old price | Fresh → normal; aging → mentioned only if it decides the result ("though its price is from 2 days ago"); too old → excluded | D28 |
| Stock unknown in-store | Assumed available; note only where it matters | D28 |

---

## 11. Data needs and supermarket integrations

### 11.1 Sources [D22, D33]
**v1: supermarket websites (including their own online stores and delivery) and their promotional flyers only.** Third-party delivery apps and other comparison apps are not used in v1.
**Candidate chains** (final list after feasibility + legal check): Lulu, Al Othaim, Al Mazraa (cheap end); Panda, Carrefour, Danube (most used). ~5–6 chains chosen to cover the full price range.
**Rule: data quality beats store count.** A source is used only if its prices can be kept accurate and fresh. **Transparent coverage:** the "Stores I check" list is always available.

### 11.2 Collection rules [D33, D47]
- Legal review of methods and each source's terms before launch.
- **No getting around logins or technical blocks**, including with browser agents. A blocking store is handled by its flyers, by asking the store (data-only partnership, never affecting ranking [D5]), or by leaving it out.
- Polite request rates; per-source health monitoring; a failing source automatically ages into the freshness tiers.

### 11.3 Price record (append-only; history from day one)
listing ID · price · regular price · offer type/terms (multi-buy, member, bundle) · **channel** (online / in-store / flyer) · source · valid-from/to (flyers) · collected-at · stock status · confidence. No published price in any source → not compared. Expired flyer offers never shown [D3].

### 11.4 Freshness tiers [D28, D37, D43]
Fresh → normal; aging → used, mentioned if decisive; too old → excluded. Tighter for fresh items and in season mode. Exact limits set from collection frequency.

### 11.5 Reference tables (maintained)
Typical fresh amounts [D37] · per-person occasion amounts [D38] · dish → ingredients [D35] · household size ranges and common packs [D24] · kind rules [D7, D37] · brand sensitivity by category [D26] · generic brand names [D26] · spelling/nickname dictionary [D36] · category scope boundary [D34] · seasonal staples [D38, D43] · daily Riyadh iftar times [D43] · branch locations and drive times by district · each store's delivery coverage, fees, minimum order and slots.

### 11.6 Quality loop [D28, D40, D45]
User reports (price different, use my price, not the same product), regular human spot checks on the most-used products, and a human match-review queue. **No single report changes shared data**; it lowers confidence until re-checked or confirmed by several independent reports.

### 11.7 Deep links [D21]
Per store: link to the product page where supported, otherwise the store's search for that product. Verified store by store.

---

## 12. Business model and monetization [D5]
- Free at launch; no monetization for now.
- **Ranking must never depend on who pays us.** Any future partnership (data access or otherwise) must state this in writing.

---

## 13. Technical setup and implementation

### 13.1 Stack [D48]
- **App:** React Native (Expo) + TypeScript, iOS and Android (same stack as Mushafna). Test Arabic right-to-left layout in the first screens.
- **Backend:** Supabase (Postgres, auth, storage, server functions). TypeScript across app, web and server.
- **Web:** shared list pages, simple web chat, landing page.
- **Collectors and engine:** backend services / scheduled jobs.

### 13.2 System overview
```
[Supermarket websites] [Flyers]
          │                │
          ▼                ▼
  Collection pipeline (collectors → raw snapshots → extraction → validation)
          │
          ▼
  Catalogue + matching + price history + reference tables
          │
          ▼
  Basket engine (deterministic) ──► result JSON
          │
          ▼
  AI conversation layer (understand · ask/assume · tools · reply · number check)
          │
          ▼
  iOS / Android app        Web (shared lists, web chat)
```

### 13.3 Data model (core tables)
- `canonical_products`: brand, kind, variant, size_value, size_unit, unit_normalized, pack_count, category, is_fresh, is_store_brand, barcodes[]
- `stores`, `branches` (coordinates), `store_delivery` (coverage, fees, minimum order, slots)
- `store_listings`: store, store_product_id, raw name(s), url, canonical_product_id, match_confidence, match_status (auto / reviewed)
- `prices` (append-only, 11.3)
- `flyers`, `flyer_items` (extraction, validity, review status)
- Reference tables (11.5)
- `users`, `user_facts`, `user_signals` (counts, recency, status hint/preference), `lists` (past lists), `conversations`
- `reports` (price, use-my-price, mismatch, store requests, city requests)

### 13.4 Product matching pipeline [D45]
Barcode → certain. Else candidate generation (brand + compatible size + Arabic/English text similarity) → AI judgment (same / different / unsure + confidence + reason) → thresholds → human review queue (popularity-ordered + user reports) → reviewed matches locked and reused.

### 13.5 AI layer [D46]
Model chosen by **benchmark on real Saudi-dialect grocery lists** (understanding + reply quality in light Saudi, formal Arabic, English). Tool calls: `parse_list`, `search_products`, `run_basket`, `get_user_memory`, `update_memory`, `report_price`, `report_mismatch`. Behaviour rules live in a maintained system prompt with worked examples per judgment area (principle + examples + anchors) [D20]. **Number check** before every reply. Cost control: the engine does the heavy work in code; caching.

### 13.6 Location and distance
Saved point or district centroid; branch list per chain; drive times precomputed per district × branch at typical hours (maps provider to choose); store delivery coverage checked against the saved location.

### 13.7 Testing
- **Engine scenario library:** one or more tests per decision (e.g. "milk, no size → common pack"; "3-for-24, user needs 1 → single price"; "store missing an item ranks fairly"; "no tiny split").
- **Conversation test suite** from the journeys and edge cases, in Saudi dialect, formal Arabic and English.
- **Real lists** from family and friends, written as on WhatsApp.

### 13.8 Privacy and legal
Saudi Personal Data Protection Law: data minimization, privacy policy (including link-tap analytics), user deletion, decision on data hosting location with a lawyer. Legal review of price collection [D33].

### 13.9 Open technical items (decide during the build)
AI model (benchmark) · collection frequency and exact freshness limits (after feasibility check) · maps provider · team roles (collectors, engine, app, match review, spot checks) · data hosting location.

---

## 14. First-version scope and roadmap

### 14.1 Build order [D47]
1. **Test slice:** a real, messy snapshot (copied as-is, not cleaned) of **2–3 stores** from different ends of the price range (e.g. Othaim or Lulu, plus Panda or Danube), **~300–500 products** covering a typical weekly list (dairy, rice, oil, bread, chicken, vegetables, cleaning, baby), plus deliberate edge cases (out of stock, old price, uncertain match). **In parallel:** data feasibility + legal check for all 6 candidate stores.
2. **Basket engine** + scenario test library.
3. **AI layer** + dialect benchmark; test with real lists from family and friends.
4. **App + shared list pages.**
5. **Scale data:** collectors for all feasible stores, price history, reference tables, human match review.
6. **Soft launch** to a small group, then main launch — possibly timed before Ramadan 2027 (early February), with the soft launch 1–2 months earlier to build price history and fix problems [D43].

### 14.2 After launch
1. Third-party delivery apps as sources (first expansion) [D33].
2. "Is this really a deal?" and price drop alerts (after ~2–3 months of history) [D23].
3. Voice and photo input [D31].
4. More stores (ranked by user requests) and more cities (ranked by demand) [D41, D44].
5. Revisit: promotions stacking and bank-card offers [D23].

### 14.3 Launch readiness checklist
- [ ] Every launch source passed feasibility, legal and quality checks
- [ ] Engine scenario library passing
- [ ] Conversation suite passing in Saudi dialect, formal Arabic, English
- [ ] Top ~1,000 product matches human-reviewed
- [ ] Reference tables complete for launch categories
- [ ] Number check active on every reply
- [ ] Feedback buttons working end to end
- [ ] Privacy policy and data deletion live
- [ ] Arabic right-to-left reviewed on iOS and Android
