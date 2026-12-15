# Real shopping lists (AI test set)

`raw/real-lists-2026-12-15.txt`: 9 real lists from the founder's family and friends, **exactly as written**. Never clean them up: the mess is the test.

`real-lists.json` (built by `node data/test-lists/build.ts`): 13 test lists. The four long ones are split in two, and the originals are kept whole too, for long-list tests [D42]. For every item it holds the expected reading and what Dabr should do with it:

| Handling | Meaning | Count |
|---|---|---|
| assume | obvious normal version, one-line assumption [D8] | 80 |
| fix_quietly | typo / stretched letters [D36] | 2 |
| fairly_sure | best guess + one tappable line [D36] | 36 |
| ask | tap-option question in the single round [D8] | 6 |
| conditional | only if the price is good: one-line verdict [D50] | 1 |

The 7 uncertain readings were confirmed by the founder on 2026-12-15 (noted on each item). "لحم مفرررم دجاج ١٠حبات" is two items (minced meat; 10 whole chickens).

## What these lists show (the AI must handle all of it)
- **Many separators:** new lines, `+`, `،`, `,`, `_`, `-`, `و`, and sometimes **none** ("بيض حليب بودرة", "فوم او الكويتي معجون طماطم").
- **An item broken across two lines:** "جبن" / "شرائح" = sliced cheese.
- **Category headings that are not items:** "اللحوم والدواجن :", "الصوصات:", "للحلويات:". They also help: under "للحلويات", "نستله" means Nestlé cream.
- **A plain word that is a heading for the next lines:** "رز" then "رز مصري", "رز بسمتي".
- **Brand alternatives:** "تاج او مراعي", "زيت عربي او زيت العافيه" (either is fine).
- **Brands used as product names:** نيدو, ليبتون, نستله, كويكر, دريم ويب, كيري [D26].
- **Stretched letters for emphasis:** تووونه, تمررر, مفرررم.
- **Quantities and units in Arabic:** "١٠حبات", "٣ حبات", "صدور رويال ١٠", "كرتون", "كيس".
- **Constraints in plain words:** "مو مثلجة" (not frozen), "مبرد" (chilled).
- **A condition:** "صنوبر (لو سعره زين)" (pine nuts, only if the price is good).
- **Vague items:** فاكهة, اجبان, كرتون تمر (which kind?).
- **Context:** the title "قائمة مقاضي رمضان" (season mode, [D43]).

## Catalogue gap
Most of these products (Vimto, Kiri, Quaker oats, Dream Whip, qishta, pastry sheets…) aren't in the price test slice yet, which covers 16 categories. Testing how the AI *understands* lists needs no prices. For end-to-end tests, the slice needs widening (Danube is approved as a real source).
