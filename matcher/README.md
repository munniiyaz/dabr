# Matcher

Turns messy store listings into structured products and groups the same product across stores [D45].
Plain TypeScript, no dependencies, no I/O in `src/`.

## Steps
1. **Normalize** (`normalize.ts`): lowercase, Arabic letter forms unified, Arabic-Indic digits → Western, `2*1.5L` → `2x1.5l`.
2. **Brand** (`brands.ts`): dictionary of English and Arabic spellings (`Al Shaalan` / `Al-Shalan` / `الشعلان`).
3. **Kind** (`kinds.ts`): ordered keyword rules, specific before general. Anything the rules can't place stays unknown and is never compared.
4. **Size** (`size.ts`): litres/ml/kg/g in English and Arabic, multipacks, counts (`16+4Rolls`, `100Tea Bags`, `30Eggs`), per-kg produce.
5. **Parse** (`parse.ts`): combines the above, keeps the leftover "variant words" (scent, grade, line), and sets a confidence:
   - **high**: brand, kind and size all found in the name;
   - **medium**: size only in a separate field, Arabic-only name, or an assumed size;
   - **low**: kind, brand or size missing → not compared.
6. **Group** (`match.ts`): same brand + kind + size + pack count, and the variant words must agree. Stricter rules:
   - a name with 2+ extra variant words is a different product line;
   - a listing that fits two different products of another store is ambiguous and left alone;
   - loose produce groups across per-kg and tray pricing (the engine compares per kg), but variety (vine, cherry) still separates.

## Check it
- `npm test` — unit tests (each names the decision it checks).
- `npm run eval:matching` — scores against the synthetic answer key and writes `data/test-slice/reports/matching-report.md`. Only `eval.ts` reads the answer key.

## Known limits (v0)
- Results of the grouping can depend on input order in rare ambiguous cases.
- Kind rules cover the test-slice kinds only; new kinds need rules (or the AI judge, planned for "unsure" cases).
- Multi-buy offers are read by the engine from the offer field, not by the matcher.
