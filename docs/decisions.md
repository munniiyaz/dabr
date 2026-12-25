# Dabr (دبر): Product Discovery Record

_Living record of the discovery process. Updated as decisions are made. Last updated: 2026-12-25 (decision 51)._

## Name
**Dabr (دبر)**: a Najdi word for a smart, resourceful person, especially with money. Someone who knows where and when to put money, what's worth it, and how to find good deals. This is the product's personality in one word: the friend who's "دبر".

## The product
A chat-based AI grocery shopping assistant for Saudi Arabia, launching in Riyadh. The user says what they need (one product or a full list). Dabr finds matching products across supermarkets, compares prices (including promotions and delivery fees), works out the best way to buy, and explains the options. It talks like a friend who already looked everything up and says what they think. Over time it learns the user's preferences and habits.

**Central objective:** help people get the best grocery deals and prices with the least possible effort. A few things done exceptionally well beats many features.

**What Dabr is, and is not (decision 21):** Dabr gives information and opinions that help people decide and get the best deals. That's it. It does not take orders, hold carts, handle payment or deliver.

**Three principles**
1. Best possible deals: actively look for savings, don't just display prices.
2. Maximum simplicity: the AI does the complicated work. No filters, no unnecessary questions.
3. Smooth experience: natural, fast, effortless, never overwhelming.

**Working assumptions (user)**
- About 80% of products in our data will have a delivery option. Delivery is the main buying path; in-store is the secondary one. (2026-11-22)
- People almost never specify a size. They say "milk", not "1L". When they do, it's a word like "big" (كبير), not a number. (2026-11-26)
- Overall, the better-value size is usually the better one to use. (2026-11-26)

**Market evidence (research, 2026-11-23):** an Argaam price survey (Feb–Mar 2026) found the same grocery basket cost about SAR 471 at the cheapest retail chain (Lulu) vs about SAR 564 at the most expensive (Panda), roughly a 20% gap; across seven delivery apps the same smaller basket ranged from about SAR 177 (Amazon) to SAR 200 (HungerStation Market). No dedicated price-comparison app was named. Source: https://www.argaam.com/en/article/articledetail/id/1887066

---

## Confirmed decisions (user's explicit choices)

1. **Buying channel: in-store and online.** If unspecified, either is fine. Show the cheapest option; if it's in-store only, say so and give the online price as the alternative ("the cheapest is X but it's in-store only; or you can order it for Y").
2. **Delivery fees.** Online totals include delivery and service fees. If fees flip the result, show both and explain (e.g. "SAR 148 + SAR 15 delivery = SAR 163 (SAR 148 if you have free delivery)"). Ask once whether the user has a free-delivery subscription, and remember it.
3. **Price sources.** Supermarket websites/apps, promotional flyers, delivery apps. No published price in any source → don't compare that product. Every price records its source (channel) and date. Never show expired flyer offers.
4. **Target users:** everyone who currently opens several apps/sites to compare grocery prices, not only tight budgets. Design rule: do what a careful shopper would do across those apps, in seconds.
5. **Business model:** free at launch, no monetization for now. Ranking must never depend on who pays us.
6. **Launch city:** Riyadh only.
7. **Matching vague requests: same kind, any brand.** Generic request ("milk") → compare the same kind (fresh vs long-life, fat level) across all brands, pick the best. Sizes are handled by decision 24. Named brand → use that brand. Never compare different kinds in results.
8. **Ask vs. assume: smart, never annoying.**
   - Assume when there's an obvious "normal" version ("milk" = regular fresh full-fat).
   - Ask when there isn't ("fruits", "snacks").
   - Test: could a family member pick it off the shelf without calling you?
   - Use purchase history when available, as a suggestion to confirm ("Fruits: same as last time, bananas and apples?").
   - Ask everything in one round, tap-to-choose options.
   - Learn the answers, following decision 18 (a one-off answer is a hint, not a rule).
   - State assumptions in one line, including the size picked ("Fresh full-fat, 2L, better value. Want 1L?").
   - Size and quantity defaults follow decision 24.
9. **Partial results and re-running.** Show results immediately for clear items while vague items wait. When the user answers (even late), re-run the whole basket and update anything that changed.
10. **One store vs. split:** always show both side by side, plus Dabr's honest opinion on whether the split is worth it. Both are judged by value, with real totals shown (decision 25).
11. **Two equally important request types:** quick single-product check; full shopping list.
12. **Personality: a friend who looked it up.** Warm, gives opinion and reason, offers advice when worth it (e.g. a brand switch that saves a lot without real difference). Not pushy, doesn't interfere.
13. **Tone:** chatty by default; short if the user asks or clearly prefers it.
    Reference style (updated 2026-11-22 to match decision 15): "Checked all 10 for you. Panda has everything for **SAR 180**, the easiest option. Splitting between Carrefour and Danube comes to **SAR 150**, SAR 30 less, honestly worth one extra stop. Carrefour wins on chicken and rice, Danube on the rest. Want the list for each?"
14. **Language:** match the user's language and dialect (formal Arabic → formal; Saudi → light Saudi; other dialects → that dialect; English → English; other languages → that language). Product names stay as the stores list them.
15. **Savings are not the goal (decided 2026-11-22).** Dabr never tracks or reports how much the user "saved", and there is no savings counter or tracker. Dabr only informs and gives opinions; it doesn't know which option the user will take, and doesn't need to know.
    - Dabr **may** mention the price difference between options when it helps the user decide or is worth saying ("SAR 30 less than getting everything at Panda", "not worth an extra trip for SAR 6").
    - It never measures against an abstract baseline (most expensive store, average price).
16. **Location: how to ask (decided 2026-11-22).**
    - Ask for location **upfront** (at onboarding).
    - If the user declines, Dabr still works. When location would matter for a result, Dabr can ask (lightly) whether they'd like to share it to get results near them.
17. **Distance and in-store recommendations: tiered (decided 2026-11-22).**
    - Within ~15 min drive: compared normally.
    - 15–30 min: mentioned only as the friend's opinion, when the gap is worth the drive (starting rule: ~SAR 20+ or 10%+ of the basket).
    - Beyond 30 min: not excluded outright. Some people will drive far or send their driver if the difference is worth it, so when the gap is big Dabr mentions it or asks whether that's an option for them ("Lulu is SAR 60 less but it's 40 min away. Worth it if you or your driver are heading that way?").
    - Learn from their answers, following decision 18.
18. **Learning principle: learn lightly, situations change (decided 2026-11-22). Applies to everything Dabr learns.**
    - One or two answers are a hint, not a rule. The same person is in a hurry one day and not the next.
    - Only something the user says or does **often** becomes a preference.
    - Even a preference is a default, not a law: the current message and situation always win.
19. **Delivery speed: cheapest first, faster option when it matters, read cues (decided 2026-11-22).**
    - Default: show the cheapest, and mention a faster option when the cheapest is meaningfully slower and the faster one costs only a little more.
    - Small same-day differences (e.g. 40 min vs 20 min) are ignored unless the user is in a hurry.
    - A different day (e.g. cheapest only arrives tomorrow) is always mentioned.
    - Read cues: "now", "for tonight", "قبل العشاء" → fast option leads; "no rush" → cheapest only.
    - Speed habits are learned per decision 18.
20. **Judgment over rigid rules (decided 2026-11-22). Applies across the whole product.** Dabr gauges, case by case, when something is important enough to tell, when to ask, and when to just assume. The answer is usually somewhere in the middle. Numbers in this spec (minutes, SAR amounts, "3 times") are calibration anchors that guide that judgment, not hard cut-offs.
21. **How the user buys: lists + deep links; no orders or carts, ever (decided 2026-11-23).**
    - **In-store:** a clean per-store checklist the user can tick off or share (e.g. WhatsApp to the driver or family).
    - **Delivery:** a per-store list where each item links into the store/delivery app (to the product page where the app supports it, otherwise to the app's search for that product).
    - **Out of scope permanently:** pre-filled carts, placing orders, payments, delivery. Not the goal; not worth the technical challenge. Dabr's job ends at information and opinion.
22. **Launch sources: cover the full price range, data quality first (decided 2026-11-23).**
    - Around 5–6 supermarket chains + 3–4 delivery apps, chosen so both the cheap end of the market and the most-used stores are covered.
    - Working candidate list (final list depends on what we can collect reliably, topic 13): Lulu, Al Othaim, Al Mazraa (cheap end); Panda, Carrefour, Danube (most-used). Delivery apps (Ninja, Nana, HungerStation Market, noon Minutes) moved to "later" by decision 33.
    - **Rule: data quality beats store count.** A source is included only if its prices can be kept accurate and fresh. If it fails that test, drop it.
23. **Version-one features and roadmap (decided 2026-11-24).**
    - **In v1:** the core (single-product checks and full lists); **repeat lists** ("same as last week" = the list the user sent last time, re-priced with today's prices, keeping last time's sizes); **price history recorded silently from day one** (every collected price kept with its date and source).
    - **Next (once ~2–3 months of history exist):** **"is this really a deal?"** check; **price drop alerts** for items the user asks Dabr to watch (the "when to buy" half of the name).
    - **Out:** weekly budgets (conflicts with staying quiet about total spending); meal planning (scope creep, edges into what people eat); family shared lists (WhatsApp sharing covers it); stacking promotions and bank-card offers (complex; revisit after launch).
    - "Learning from past purchases" is not a separate feature; decision 18 covers it as learning from past requests and choices.
24. **Sizes: best value within normal household sizes (decided 2026-11-26).** Since people almost never say a size, Dabr picks it, and this choice drives every result.
    - **Normal household range per product type**, measured from our own data: the sizes stores sell to regular customers, excluding bulk/catering sizes (e.g. roughly milk 1–2.85L, eggs 15–30, rice 2–10kg; real ranges to be measured).
    - **Long-life items** (rice, oil, sugar, pasta, detergent, tissues…): default to the **best value per unit** within the range. Guard: don't step up to a pack costing much more than the common pack (anchor: ~2× its price).
    - **Fresh items** (milk, laban, yogurt, bread, vegetables…): default to the **common pack**, with a one-line value tip when the per-unit difference is meaningful (anchor ~15%). Example: "2L is SAR 5/L vs 6/L. [Switch to 2L]".
    - **Common pack** = the size carried by the most stores we check, refined later by the sizes users ask for most. The user's own history beats it.
    - **Always state the size picked** in the one-line assumption, with one tap to change it.
    - **Vague size words:** "big/كبير" = largest normal size; "small/صغير" = smallest; "كرتون" = the case pack; "حبة" = a single unit.
    - **Single-product check:** show a short size ladder with the best value marked ("1L SAR 6 · 2L SAR 10 · 2.85L SAR 13.50 — 2.85L is best value per liter"). **Full list:** one size per item, stated, with per-unit notes only where they matter.
    - **Compare by price per unit** (L, kg, piece, sheet, wash). Bigger is not assumed to be better value; promotions can make a smaller size better value.
    - **Wording:** a bigger pack is "better value", never "cheaper", when its total price is higher.
    - **Learning signals** (decision 18): taps on the size switch / tip, size words typed next time, list edits, which store link is opened (weak signal). If a tip is ignored 2–3 times for an item, show it less for that item. Household size is never asked; if the user states it, it's remembered as a fact.
    - **Data rule:** every product stored with a normalized unit; if the size is missing or doubtful, the product is left out of per-unit comparisons.
25. **Ranking stores when sizes differ: rank by value, show real totals, explain the gap (decided 2026-11-28).**
    - Each store is priced with **its own best-value size** per item (within decision 24's rules), so each store's real best deal is used.
    - **Ranking = value:** what each store's basket would cost for the same amount of food (converted to the size Dabr picked for each item). Ranking by basket total alone is not used, because it rewards small packs.
    - **Display = real:** each store's actual sizes and the actual total the user would pay; never a calculated number they can't find in the store.
    - **When value and total disagree**, the friend explains in one line ("Lulu is the best value; rice is 7.5/kg vs 9 at Panda. Its total is SAR 30 more because it's a 10kg bag. If you'd rather keep the bill lower, Panda's 5kg is fine.").
    - **Tie-breaker:** if two stores are close on value (anchor ~3%), the lower real total wins.
    - Applies equally to one-store vs. split comparisons (decision 10).
26. **Named brand vs. cheaper brand: mention only when really worth it, judged by category (decided 2026-11-28).**
    - The named brand is always the result. A cheaper brand is only a one-line friend's opinion after it ("Almarai laban is **SAR 7.50** at Danube. Nadec's is SAR 5.75 if you're not attached to Almarai.").
    - **Brand barely matters** (sugar, salt, flour, water, tissues, foil, basic cleaning products): mention at a moderate gap (anchor ~20%+). Store brands (e.g. Panda's or Carrefour's own label) count as alternatives here.
    - **Brand matters to people** (milk and laban, rice, coffee, tea, cheese, kids' snacks): mention only when the gap is large.
    - **Never suggest a switch** for baby formula and baby food (parents' and doctor's decision; falls under staying quiet about health).
    - Once declined for an item, don't repeat. If declined often in a category, learn the user is brand-loyal there (decision 18).
    - **Brand names used as generic words** (e.g. "فاين" for tissues, "نيدو" for powdered milk, "بيبسي" for cola): treat as the brand (safer), but show the cheaper-brand tip more readily ("Fine is SAR 19; Panda's own tissues are SAR 12 if any brand works"). Learn per user which they mean. Keep a maintained list of these generic brand names in the data.
27. **Multi-buy offers: treated as one more "size option" under decision 24, with five honesty rules (decided 2026-11-28).** Covers "buy 2 get 1", "2 for SAR X", "second at half price", bundles, member prices.
    1. **Price each store at what the user would actually pay** for the quantity Dabr picked. One bottle at a "3 for 24" store is priced at its single price (e.g. SAR 12), never the deal's per-unit price (SAR 8).
    2. **Long-life items:** a multi-buy can be the default, like a bigger pack, if it stays within the normal household range and the ~2× cost cap; the size line says so ("Picked 3 bottles, buy 2 get 1. Want just 1?"). **Fresh items:** single unit by default; one-line tip only when the deal is big.
    3. **A free item of a different product counts as zero** in the ranking, unless it's on the user's list; then it's a real gain and Dabr says so ("Conditioner is free with the shampoo, so take it off your list").
    4. **Member-only prices** count only if the user has said they're a member of that store's program. Ask once when it first matters, then remember (like the free-delivery question). Otherwise a one-line mention.
    5. **"Spend SAR X, get Y off" and bank-card offers** are out of v1 (decision 23).
    - Example (list mode): "Fairy: **Panda SAR 10** (one bottle). Carrefour has buy 2 get 1, SAR 8 each, worth it if you use a lot. [Take 3]"
28. **Out-of-stock and outdated prices: freshness tiers, speak up only when it matters (decided 2026-11-28).**
    - **Fresh price:** used normally, no label.
    - **Aging price:** still used; Dabr mentions its age in a few words only if that price decides the result ("Danube wins, though its price is from 2 days ago").
    - **Too old:** left out of comparisons, treated like "no published price" (decision 3).
    - **Out of stock:** left out for that store; that store's basket is shown as incomplete ("Panda has 9 of 10 (no chicken)") and ranked fairly by counting what the missing item would cost elsewhere, so a gap never makes a store look cheaper.
    - **Stock unknown (mostly in-store):** assumed available, with a short note only where it matters ("flyer deal, these often sell out early").
    - **"Price was different / not there" one-tap button** on results: the only feedback loop. A report lowers confidence in that price until the next collection and helps catch bad sources.
    - **Quick re-check of the winning items before answering**, where a source allows it (technical design, topic 15).
    - Exact time limits per tier and per source type (delivery apps, websites, flyers) are set in the technical stage, based on collection frequency.
    - **Clarification (2026-12-13, found while building the engine):** the "one store" option means a store that has everything. A store missing items is still shown and valued fairly, but it is effectively a hidden split, so the best single store is the most complete one, and a split that completes the list is never treated as a "tiny split" (decision 32).
29. **Memory and first-time users: ask only location upfront; everything else just in time; memory visible to the user (decided 2026-11-28).**
    - **Onboarding = one screen:** a sentence on what Dabr does, the "Stores I check" list, and location (GPS or district, decision 16). No questionnaire.
    - **Asked just in time, once, then remembered:** free-delivery subscriptions (the first time fees change the result: "Do you have a free-delivery subscription on Ninja or Nana? That changes the answer."); store memberships (the first time a member price matters, decision 27).
    - **Never asked:** household size, favourite stores, favourite brands. Learned from use (decision 18), or remembered if the user states them.
    - **What Dabr remembers:** stated facts (location, subscriptions, memberships, "I have a driver", household size if stated), soft signals per decision 18 (sizes, brand loyalty, chatty vs short, willingness to drive, speed), and past lists (decision 23).
    - **What Dabr does not remember:** purchases (it never knows them); anything about health, diet or spending.
    - **User-visible, user-controlled memory:** the user can ask "what do you know about me?" and get a short plain list; correct or delete anything ("I don't have Ninja anymore"); or reset everything. A simple settings screen shows the same facts.
    - **Principle:** keep only what helps get better deals, and make it visible. Saudi Arabia's Personal Data Protection Law applies; details handled in the technical/legal stage.
30. **Where Dabr lives: its own app plus a webpage (decided 2026-11-28/29).** Not WhatsApp-based (WhatsApp is only used for sharing, e.g. lists, per decision 21).
    - **App:** iOS and Android both at launch (one cross-platform codebase; technology chosen in the technical stage).
    - **Webpage:** (1) **shared list pages** at launch: a shared list opens as a clean, readable checklist with store links in any browser, so a driver or family member without Dabr can use it; (2) a **simple web chat** for trying Dabr without installing (can be lighter than the app, e.g. no memory settings; may come right after v1 if needed); (3) a landing page linking to the app stores.
31. **App screen: chat with result cards only; text input only in v1 (decided 2026-11-29).** Chosen for less complication.
    - **Chat** holds everything: the friend's opinion as text, and a compact **result card** (e.g. one store vs. split, totals, the key reason).
    - **Tapping the card opens the full list** for that result: per-store lists with sizes, checkboxes, store links, WhatsApp share.
    - **No separate List screen/tab.**
    - **Input in v1: text only** (typing or pasting a list, e.g. from Notes or WhatsApp). Voice messages and photos of handwritten lists may be added later.
32. **Splits: max 2 stores in the comparison; a 3rd only as the friend's opinion; in-store and delivery can be mixed; no tiny splits (decided 2026-11-29).**
    - The one-store vs. split comparison (decision 10) shows at most **2 stores** in the split.
    - A **3-store split** is mentioned only as a one-line friend's opinion when the gap is really large (after all fees and trips).
    - **Mixing channels is allowed**, priced with the existing rules (delivery fees, decision 2; distance, decision 17). Example: "Get the heavy things (rice, water, oil) delivered from Lulu via Ninja, and pick up the fresh items at Danube, 6 min from you."
    - **No tiny splits:** if the second store would only get one or two items for a small difference, don't propose the split; say it's not worth it ("not worth a second stop for SAR 6").
33. **Data sources for v1: supermarket websites and flyers only (decided 2026-12-03; replaces the 2026-11-30 "collect everything" choice).**
    - **v1 sources:** the supermarkets' own websites (including their own online stores and delivery, with their fees) and their promotional flyers.
    - **Not in v1:** third-party delivery apps (Ninja, Nana, HungerStation Market, noon Minutes, etc.) and other price-comparison apps/sites. Delivery apps to be reconsidered later (how to add them: permitted collection after legal review, or partnerships for data access only, never ranking, decision 5).
    - **Quality gate:** only show prices that pass it (known source, known date, fresh enough; decisions 3, 22, 28).
    - **In-store price rule:** in-store recommendations only use prices known to be valid in the store (flyers, or stores where online and shelf prices are the same). A website's online price is not assumed to be the shelf price.
    - **Legal review** of collection methods and each source's terms before launch; don't get around logins or technical blocks.
    - **Effect on earlier decisions:** "delivery" in v1 means the supermarkets' own delivery (decisions 2 and 19 apply to it). Decision 22's delivery-app candidates move to "later". The 80% delivery assumption now depends on how many chains run their own online stores (to be checked in the data stage).

### Scenario decisions (topic 14)

34. **Scope of products: the normal shopping list (scenario 1, decided 2026-12-06).**
    - **In scope:** food, drinks, household and cleaning, personal care, baby products.
    - **Out of scope:** electronics, appliances, clothing, toys, medicine. Reason: for these, the real comparison includes retailers Dabr doesn't check (e.g. electronics stores, pharmacies), so a "cheapest" claim would be false; electronics also need specs/warranty comparison.
    - **Out-of-scope request:** a short, honest, warm reply ("I only check groceries and household items at supermarkets, so I can't tell you the best air fryer price, sorry. Anything for the kitchen I can help with?"). Medicine: point to pharmacies, no advice.
    - **Out-of-scope item inside a list:** price everything else and say it in one line ("Skipped the air fryer, it's outside groceries").
    - Needs a maintained category boundary list in the data.
35. **Off-topic chat: friendly but focused (scenario 2, decided 2026-12-06).**
    - **Small talk** ("hi", "thanks"): a short, warm reply, then back to helping ("You're welcome! Anything else for the list?").
    - **Dish → list is in scope:** "I want to make kabsa for 8, what do I need?" → Dabr lists the typical ingredients as tap-to-confirm options (households differ), then prices the basket.
    - **"What should I cook tonight?":** Dabr doesn't pick meals (decision 23; stays quiet about what people eat), but can share relevant offers: "That's your call 😄 but chicken is on a good offer at Othaim this week, if that helps. Tell me the dish and I'll price it."
    - **Recipes and cooking steps:** declined in one line.
    - **Everything else** (weather, news, homework…): a short, kind "I only help with grocery shopping."
36. **Product not found, misspelled or ambiguous: act by confidence (scenario 3, decided 2026-12-06).**
    - **Sure** (e.g. "almari" → Almarai): fix quietly; the result shows the correct name so any mistake is visible.
    - **Fairly sure:** best guess plus one line ("Took Lipton as tea bags. [Iced tea?]").
    - **Unsure:** ask with tap-to-choose options in the same single round as other questions (decision 8); the rest of the list is priced meanwhile (decision 9).
    - **Not found anywhere:** say so plainly, never invent a price. Offer a close product of the same kind if one exists (decision 7): "Couldn't find Kerrygold butter in the stores I check. Lurpak is the closest. [Use it]".
    - **Found in only one store:** show the price with "only found at Carrefour" so the user knows there was no comparison.
    - **In a list:** not-found items are grouped in one line at the end ("Couldn't find: X, Y").
    - **Learning:** corrections teach Dabr per user (lightly, decision 18) and feed a shared dictionary of spellings and nicknames across all users (e.g. "مرعي" = Almarai).
37. **Fresh produce and meat sold by weight: smart defaults per item plus "kind" rules (scenario 4, decided 2026-12-06).**
    - **Compare per kg**, or per piece where sold by piece (e.g. whole chicken by weight class, 1000g/1100g).
    - **Typical household amount per item** from a maintained table (~100–150 common fresh items; e.g. tomatoes 1kg, onions 1kg, garlic one head or small pack, coriander one bunch, whole chicken one piece). Stated in the assumption line, editable, learned per user (decision 18).
    - **Produce kind rules:** origin doesn't matter by default (cheapest wins, origin shown); variety matters where people care (e.g. dates: Sukkari vs Khalas are different kinds).
    - **Meat and chicken kind rules:** fresh vs frozen, cut, and local vs imported are all part of the kind; never compared against each other.
    - **Defaults:** "chicken" = fresh whole chicken. "لحم" (meat) = ask (lamb/beef/camel, local/imported) with tap options, unless history answers it.
    - **Weighed online items:** shown as "approx., final price by weight".
    - **Fresh items get tighter freshness limits** on prices (decision 28).
38. **Quantities for an occasion: estimate when there are items or a dish (scenario 5, decided 2026-12-06).**
    - When the user asks for quantities ("for 10 people"), answering is not a breach of "stays quiet about how much people buy" (that rule covers unsolicited comments).
    - **Maintained per-person table** for common items and dishes (rice, chicken, meat, bread, drinks…), **rounded up generously** for Saudi hospitality, and the reply says so ("Rice for 30: **10kg** (rounded up, better extra than short)"). Editable like any assumption.
    - **Large quantities may use bulk sizes** beyond the normal household range (big rice sacks, cases of water), with the usual best-value logic (decisions 24, 25).
    - **Dish → list** applies (decision 35): "kabsa for 30" → ingredients with quantities → priced basket.
    - **No items given** ("groceries for the week"): don't guess a basket; offer "same as last week?" (decision 23) if there's history, otherwise ask what's on the list.
    - **"Ramadan supplies":** needs items, but Dabr may offer common Ramadan staples as tap options (e.g. dates, laban, sambousa pastry, Vimto, oats).
39. **Seemingly contradictory requests: constraints are fixed, "cheapest" optimizes inside them (scenario 6, decided 2026-12-06).**
    - What the user fixes (brand, store, channel, timing) is respected. "Cheapest milk, only Almarai" = best store for Almarai; "everything from Panda, cheapest" = best choices within Panda.
    - **One line, once, only when relaxing a constraint makes a big difference** ("Everything from Panda is **SAR 210**. Fyi, splitting with Lulu would be SAR 60 less, but Panda it is 👍"). Not repeated if declined.
    - **Speed vs price:** handled by decision 19.
    - **Impossible combinations:** say so plainly and give tap options that each relax one constraint ("Lulu doesn't carry Almarai laban. [Almarai at Danube, SAR 7.50] [Another brand at Lulu, SAR 5.75]").
    - **Changes mid-chat:** latest message wins (decision 18); the basket re-runs (decision 9).
40. **User disputes a price: acknowledge, show our source, let them decide (scenario 7, decided 2026-12-10).**
    - **Never argue.** Acknowledge and show what we have, with source and date ("Thanks! I have **SAR 7.50** from Panda's website, checked yesterday. If you saw 6.50 on the shelf, it may be an in-store offer.").
    - **One-tap "[Use 6.50 for this list]"**, clearly marked as the user's own price; affects only that user's result.
    - **Counts as a report** (decision 28): confidence in our price drops until the next collection. **Shared data is corrected only after verification** (several independent reports or a re-check), so no single person can change prices for everyone.
    - **Store we don't cover:** "I don't check Tamimi yet, so I can't confirm it, but thanks for the tip." Same "use your price" option. These reports also signal which stores people want added (scenario 8).
41. **Asking about a store we don't cover: honest, still useful, and counted (scenario 8, decided 2026-12-12).**
    - Say it plainly, then still help: "I don't check Tamimi yet. Among the stores I do check, Danube is cheapest at **SAR 7.50**." Linked to the "Stores I check" list.
    - "Cheapest" always means among the stores Dabr checks; never imply more.
    - **Every request is counted** (with decision 40's price reports) into a ranking of which stores to add next; a store is still added only if it passes the quality rule (decision 22).
    - **When a requested store is added**, Dabr tells that user in the chat next time ("By the way, I now check Tamimi, which you asked about"). No push notification needed.
    - **Regular store not covered** ("I only shop at Nesto"): be honest that it can't be compared; offer a comparison of the covered stores; remember the fact (decision 29) so Dabr doesn't keep suggesting stores they don't use; can still compare their usual items across covered stores if they want.
    - **Delivery apps** ("what about Ninja?"): "Not yet, it's coming" (decision 33).
42. **Very long lists (50+ items): rules scale with the list (scenario 9, decided 2026-12-12).**
    - **Questions capped** to the most important few (anchor ~5): those where a wrong guess changes the result most (e.g. "منظفات", "اشياء للفطور", "لحم"). Everything else is assumed from history and defaults, and flagged for easy fixing.
    - **Assumptions summarized in chat, detailed in the list:** "Made 14 assumptions (sizes and types). They're marked in the list, tap any to change."
    - **Tips ranked:** only the top 1–2 by value appear in chat text; the rest show as small markers on items in the full list (decision 31).
    - **Progressive results:** clear items first (decision 9); the comparison card updates as the rest resolve.
    - **Messy input understood:** quantities ("2 حليب"), notes, numbering, blank lines, mixed Arabic/English.
    - **2-store split limit stays** (decision 32).
    - Principle: the chat stays a short friend's summary; the full list holds all detail.
43. **Ramadan and Eid: a light "season mode" (scenario 10, decided 2026-12-12).**
    - **Data:** collect prices and flyers more often during Ramadan and before Eid, with tighter freshness limits (decision 28).
    - **Iftar-aware delivery:** Dabr knows Riyadh's daily iftar time; if the cheapest delivery would arrive after iftar, it says so (decision 19): "Carrefour is cheapest but its next slot is after iftar. Danube can deliver by 5:30 for SAR 8 more."
    - **Stock notes on seasonal staples:** "Flyer deal on Vimto, these sell out fast."
    - **Careful wording:** until the "is this really a deal?" check exists (decision 23), seasonal offers are called "on offer", never "great deal".
    - **Seasonal staples as tap options** for Ramadan/Eid shopping (decision 38).
    - **Light greeting:** "رمضان كريم" in the first chat of the season, once.
    - **Roadmap note (to decide later):** Ramadan 2027 starts around early February. Option: a smaller soft launch 1–2 months earlier to build price history and fix problems, then the main push for Ramadan.
44. **Users outside Riyadh: always answer, clearly labelled as Riyadh prices (scenario 11, decided 2026-12-12).**
    - **Always give the answer**, noting that these are Riyadh prices ("These are Riyadh prices; I only cover Riyadh for now"). Reason: the user may be travelling but shopping for home, e.g. sending the list to family in Riyadh.
    - **No in-store or distance recommendations** for locations outside Riyadh (no branch data there).
    - **Delivery** only where we know a store delivers to their location; otherwise say it's unknown.
    - **"Tell me when Dabr comes to [city]"** option, counted as demand by city to guide expansion (like decision 41).
    - **Saved location, not live GPS:** Dabr uses the saved "Home" location (decision 16). A Riyadh user who's travelling gets normal Riyadh results; if they say "I'm in Dammam now", the outside-Riyadh rules apply for that chat.
    - **Edges of Riyadh** (e.g. Diriyah, outskirts) are treated as Riyadh; distance and delivery coverage decide what's available (decisions 17, 33).
45. **Uncertain product matching across stores: match by confidence (scenario 12, decided 2026-12-12).**
    - A **false match** (two different products compared as the same) is the worse error; a missed match only reduces coverage.
    - Exact matching matters most for **named-brand requests**; generic requests only need the same kind (decision 7).
    - **Barcode or high AI confidence:** compared normally.
    - **Medium confidence:** compared, but if that match decides the result Dabr adds one line ("Lulu's listing looks like the same milk but doesn't say the size, so double-check").
    - **Low confidence:** not compared; counts as "not found" in that store.
    - **Human review** of matches for the top products (roughly the top 1,000, covering most baskets).
    - **"Not the same product"** user option next to the price-report button (decision 28), feeding the review queue.

### Technical decisions (topic 15)

46. **Core principle: the AI talks, the engine calculates (decided 2026-12-12).** All prices, totals, rankings and splits come from a deterministic basket engine; the AI understands input, decides what to ask, and writes the reply from the engine's result. Every number in a reply is checked against the engine output before it's shown.
47. **Build approach: start with a real test slice to develop the engine and AI first (decided 2026-12-12).**
    - **Test slice:** 2–3 stores from different ends of the price range (e.g. Othaim or Lulu, plus Panda or Danube); ~300–500 products covering a typical weekly list (dairy, rice, oil, bread, chicken, vegetables, cleaning, baby).
    - **Messy like the real thing:** a real snapshot copied as-is from store websites (Arabic/English names, missing sizes, multi-buys, store brands), not hand-cleaned; plus deliberate edge cases (out of stock, old price, uncertain match) so every scenario decision is tested.
    - **Tested with real lists** from family and friends, written as they'd write them on WhatsApp.
    - **In parallel: a quick data feasibility check** for each of the 6 candidate stores (can we get prices from the website; any legal problem).
    - Scale up data collection once the engine + AI work.
    - Note: data collection is expected to be the hardest part to keep working (layout changes, blocks, bad listings, naming), even if it's easier to start.
    - **No getting around blocks, including with browser agents** (e.g. Claude in Chrome): a site that blocks automated collection is handled by asking the store, using its flyers, or leaving it out (decision 33). Claude in Chrome may help gather the small test snapshot only from sites that don't block and whose terms allow it.
48. **Stack: React Native (Expo) + TypeScript, with Supabase (decided 2026-12-12).** Same stack as Mushafna. One language (TypeScript) across the app, the web pages (shared lists, web chat) and server functions. Test Arabic right-to-left layout early, in the first screens.
49. **Test slice stores (decided 2026-12-13), based on the feasibility check (`claude/dabr-store-feasibility-check.md`):** Carrefour + LuLu + Danube websites (cheap, middle and premium; all with own delivery), plus a sample of Othaim flyer items to test the flyer / in-store path. **Al Mazraa dropped** from the Riyadh launch candidates (small Riyadh presence). Panda still to verify (website prices vs app-only).
    - **Update 2026-12-14:** Carrefour's and LuLu's terms prohibit copying/storing their content for commercial use without permission (Carrefour also prohibits automated agents), so their part of the test slice is **synthetic** (their website style, invented prices) until permission. **Danube: the founder confirmed Danube is OK with it** → real Danube data in the test slice. Othaim flyer: synthetic for now. Permission letters to be sent later (founder's choice), before launch.

### Decisions from real shopping lists (2026-12-15)

50. **"Only if the price is good" items, e.g. "صنوبر (لو سعره زين)" (decided 2026-12-15).** Dabr gives a verdict instead of just pricing the item:
    - Judge the price against **other stores** and against the item's **usual price** from price history [D23].
    - **Good price** → add it to the basket and say so in one line ("Pine nuts are **SAR 28** at Danube, cheaper than usual, so I added them").
    - **Not good** → leave it out of the totals and say so in one line with a tap to override ("SAR 45 is above the usual SAR 35, so I left them out. [Add anyway]").
    - **Never dropped silently.** Every number in the verdict comes from the engine [D46].
    - **Little history yet** (early on, or a rare item): judge against other stores only, and say that's what the judgment is based on.
    - Clarifications from the same lists: "A او B" brands = either is fine, so pick the better value of the two and say which; a stated count of pieces ("صدور رويال ١٠" = about 10 breasts) is the total amount, so choose packs that add up to about that.

### Technical decisions from the build

51. **AI model: Claude Sonnet 5.5 for both reading the list and writing the reply (decided 2026-12-25).** Based on the first benchmark on the 13 real lists (`ai/eval/reports/benchmark-2026-12-25.md`): Sonnet found 125/126 items with no real reading mistakes, asked 3 extra questions, and wrote replies in light Saudi dialect with honest split opinions. Haiku 5.5 was ~16× cheaper but merged items, dropped brands, asked 6 unnecessary questions (against D8) and misreported one result. Cost measured at ~$0.02–0.06 per list (avg $0.037); to be reduced by trimming the reading output, caching the instructions, and sending small talk to a cheaper model. Re-check when new models come out, using the same benchmark.

## Assistant suggestions not objected to (treated as accepted, open to revisit)

- **Price storage:** prices collected on a schedule into our own database; the AI searches that, not stores live. Needed for instant basket re-runs.
- **Identical-product matching across stores** (e.g. "Almarai Fresh Milk Full Fat 1L" vs "حليب المراعي طازج كامل الدسم ١ لتر"): barcodes where listed, otherwise AI matching on brand, type, size.
- **Partial results:** label as partial ("Best for 4 of 6 items: Panda, SAR 86"); call out changes explicitly on re-run; if the user never answers, the result stands with no reminders; same re-run rule when items are added/removed/edited.
- **Substitutes vs. "never compare different kinds":** results always compare the same kind. A different kind only comes up as the friend's opinion, when the saving is big and it won't matter for the use (e.g. frozen chicken breast for kabsa).
- **When the friend speaks up:** a split or swap is meaningfully cheaper; a difference is too small ("not worth an extra trip for SAR 6"); a "deal" isn't really a deal (needs price history, later).
- **When the friend stays quiet:** what people eat, how much they buy, health, total spending. Doesn't repeat a suggestion already turned down for that item. Max one opinion per reply (two on a big list). Size/value tips (decision 24) are price information, not comments on how much people buy.
- **Chatty, not long:** warmth in a few sentences; prices and store lists bold and scannable. Switch to short if asked, if the user keeps replying in one or two words, or says "just the price". Per decision 18: a switch applies to the current conversation; it becomes the user's default only if it happens often.
- **Dialect:** if unclear (e.g. a message that's just "حليب"), default to light Saudi. Keep any dialect light, never exaggerated.
- **Location details:**
  - Upfront ask gives two choices: share GPS, or pick a district (for people who don't want to share exact location). One line on why: "so I show stores near you and who delivers to you."
  - If declined: show prices city-wide; in-store results name the store without distance; online results note that delivery availability depends on the area. The location offer appears at most once per conversation, and only when it changes the answer.
  - Remember "Home"; allow adding "Work" later.
  - "Near" measured by drive time, not km (Riyadh traffic).
- **Distance extra rules:**
  - If a far store delivers to the user, distance stops mattering: show the delivery price instead of suggesting the drive.
  - For a single-item check, don't suggest a long drive unless the gap is really large.
- **How decision 18 works in practice:**
  - **Facts vs. choices.** Facts the user states (location, free-delivery subscription, "I have a driver", household size) are remembered directly until they change them. Choices and behaviour (which store they picked, chatty vs. short, willing to drive far, sizes picked) are soft signals.
  - **"Often" = roughly 3 consistent times** with no contradicting choice in between, before it becomes a preference. Tune later.
  - **Preferences fade:** if the user acts against a preference a couple of times, it goes back to being a soft signal.
  - **Context cues override everything** in the moment ("I need it now", "for tonight", "no rush").
  - Learned things are used to shape defaults and suggestions ("same as last time?"), never to silently hide options.
- **Delivery coverage is a data job:** store each store/app's delivery coverage and slot availability, and check it against the user's location. No separate product decision needed.
- **How decision 20 is written into the spec:** every judgment area gets (a) the principle, (b) a few worked examples of "tell / ask / assume / stay quiet", and (c) starting anchors. Examples teach the AI the judgment better than thresholds alone, and give the dev team something testable.
- **Deep links need an app-by-app check:** which store/delivery apps support links to a specific product vs only to search or home. Part of the data/integration work (topic 13).
- **Transparent coverage:** Dabr is open, lightly, about which stores it checks (e.g. a small "Stores I check" list), so "cheapest" has an honest meaning.
- **Full-list view details (proposed 2026-11-29, within decision 31):**
  - Shows a small price per unit next to each item (the chat itself only mentions per-unit value in tips).
  - Items can be edited there (change size, remove) as well as by chat; either way the basket re-runs (decision 9) and Dabr points out changes in the chat.
  - A simple way to reopen the latest result (e.g. a "last list" shortcut at the top of the chat), so it isn't lost in chat history. Not a separate screen.

---

## Open questions

### Big decisions
All resolved:
1. ~~Savings baseline~~ → decision 15.
2. ~~Location~~ → decisions 16, 17, 19 (coverage is a data job).
3. ~~How the user actually buys~~ → decision 21.
4. ~~First-version scope~~ → decisions 22 (sources) and 23 (features).

### Smaller decisions
5. ~~Size vs. unit price~~ → decisions 24 and 25.
6. ~~Named brand vs. cheaper brand~~ → decision 26.
7. ~~Multi-buy offers~~ → decision 27.
8. ~~Out-of-stock items and possibly outdated prices~~ → decision 28.
9. ~~Memory and personalization~~ → decision 29.
10. ~~Interface~~ → decisions 30 and 31. Small follow-ups proposed (see suggestions): price per unit in the full-list view; editing in the list view; reopening the latest list.
    - Research note (2026-11-28): since 15 Jan 2026, WhatsApp's Business API bans general-purpose AI chatbots; AI built into a specific business service is still allowed, but Meta keeps broad discretion over what counts as "general-purpose". Sources: https://techcrunch.com/2025/10/18/whatssapp-changes-its-terms-to-bar-general-purpose-chatbots-from-its-platform/ , https://gulfnews.com/technology/no-more-chatgpt-and-perplexity-on-whatsapp-meta-bans-major-ai-chatbots-from-2026-1.500316016
11. ~~Splits~~ → decision 32.

### Later topics
12. ~~Extra features~~ → decision 23.
13. ~~Data collection~~ → decision 33 (v1: supermarket websites + flyers). Later: how to add third-party delivery apps.
14. ~~Scenarios and edge cases~~ → decisions 34–45 (completed 2026-12-12). List covered:
    1. ~~Out-of-scope products~~ → decision 34
    2. ~~Off-topic chat~~ → decision 35
    3. ~~Product not found, or misspelled~~ → decision 36
    4. ~~Fresh produce and meat sold by weight~~ → decision 37
    5. ~~Quantities for an occasion~~ → decision 38
    6. ~~Contradictory requests~~ → decision 39
    7. ~~The user disputes a price~~ → decision 40
    8. ~~Asking about a store we don't cover~~ → decision 41
    9. ~~Very long lists~~ → decision 42
    10. ~~Ramadan and Eid~~ → decision 43
    11. ~~A user outside Riyadh~~ → decision 44
    12. ~~Product matching Dabr isn't sure about~~ → decision 45
15. ~~Technical setup~~ → decisions 46–48; details in `claude/dabr-technical-design-draft.md`. Remaining items (AI model, collection frequency, maps provider, team roles, data hosting) are decided during the build.

**Final spec written 2026-12-12:** `claude/dabr-product-spec.md` (consolidates decisions 1–48 into the 14 sections).

---

## Final goal
A detailed, coherent product spec for an AI coding assistant or dev team, covering: vision and value; target users; core features and priorities; user journeys and conversation design; AI reasoning and decision rules; product matching and price comparison; deals, promotions, alternatives; best shopping combinations; preferences and personalization; edge cases; data needs and integrations; business model; technical setup; first-version scope and roadmap.
