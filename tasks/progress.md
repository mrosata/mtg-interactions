# Senior-eng cleanup progress

## US-001 — Replace catalog/allRules Proxy exports with explicit getters (done 2026-05-23)

**What changed**
- `pipeline/catalog.ts`: removed the `tagCatalog` Proxy, added `getTagCatalog(): TagDef[]` that delegates to `aggregateTagDefsSync()`. `RULE_VERSION` is unchanged.
- `pipeline/rules/index.ts`: removed the `allRules` Proxy, added `getAllRules(): Rule[]` that delegates to `aggregateRulesSync()`. The async re-exports (`allRulesAsync`, `ensureWarmed`) are unchanged.
- `pipeline/index.ts`: `tagCards` and the artifact builder now call the new getters once and reuse the local references.
- `pipeline/e2e.test.ts` and `pipeline/catalog.test.ts`: updated to call the new getters.

**Files NOT touched (no references existed)**
- `pipeline/graph.ts` — takes the catalog as a function parameter, no module import of `tagCatalog`.
- `pipeline/coverage.ts` — never imported catalog or rules.
- `pipeline/scripts/*` — already used `aggregateRulesSync` / `aggregateTagDefsSync` from `../rules/aggregator` directly.

**Verification**
- `npm run test:pipeline` — 134 files, 1315 tests pass.
- `npm run build:cards -- --set tdm` — emits the artifact, 277 cards / 271 tagged / 4275 edges.
- `npm --prefix app run build` — tsc -b + vite build succeed.

**Note for the next person**
- The sync getters still throw "aggregator not warmed" if you call them before `ensureWarmed()` resolves. The whole point of swapping out the Proxy was to make that requirement visible at the call site — please don't reintroduce a top-level array that hides it.
- If you find an external (non-pipeline) caller still importing `tagCatalog` / `allRules` as values, that's a regression; the only `tagCatalog` reference that should remain is the **field name** on the JSON artifact (`Artifact.tagCatalog`), which is unrelated.

## US-002 — Pre-compute tribe-type map in buildEdges (done 2026-05-23)

**What changed**
- `pipeline/graph.ts`: tribe-edge gate was scanning `source.tags` per (source, target) pair to look up the source's `effect.create_creature_token` metadata. Replaced with `tribesByOracleId: Map<oracleId, Set<creatureType>>` populated in the same single pass that already indexes `cardsByTag`. Inner-loop check is now an O(1) `Set.has`.
- Dropped `cardsByOracleId` (the only consumer was the tribe gate).
- Extracted the `'condition.cares_tribe.'` literal to a `TRIBE_PREFIX` const so the prefix and the `slice(prefix.length)` can't drift.

**Behavior preservation**
- Pre-pass aggregates creature types via `Set` union, not `.find()`. Today's `effect.create_creature_token` rule only ever emits one such tag per card, so the union is equivalent — but if a future rule change ever emits two, the new code keeps both tribes instead of silently dropping the second. Edge-dedupe key is unchanged.
- Standard build edge count is byte-identical: **748,281 before, 748,281 after.**

**Verification**
- `npm run test:pipeline` — 134 files, 1315 tests pass (includes the existing `tribe edge only forms when token creature type matches` test in pipeline/graph.test.ts).
- `npm run build:cards -- --standard` — 4274/4446 cards tagged, 748,281 edges (matches baseline exactly).
- `npm --prefix app run build` — tsc -b + vite build succeed.

**Note for the next person**
- The tribe-types pre-pass piggybacks on the existing `cardsByTag` loop — please don't split it into a second pass over `cards` "for clarity"; that's the whole point of the change.
- If you add a new effect tag that should also gate edges by some per-card metadata, the same pattern works: build a `Map<oracleId, ...>` in the existing tag loop and consult it in the pairing loop. Don't reach back into `card.tags` from inside the (source × target) join.

## US-003 — Simplify stripReminderText to a single-pass replace (done 2026-05-23)

**What changed**
- `pipeline/normalize.ts`: `stripReminderText` previously ran `text.replace(/\([^)]*\)/g, '')` twice — once inside the empty-check ternary, once inside the non-empty branch. Refactored to strip once into a local `stripped`, then branch on that single value. The two branches still use their original post-processing (`\s{2,}` collapse for the empty check, `[ \t]+\.` collapse for the final return), so behavior is unchanged.

**Behavior preservation**
- Existing `pipeline/normalize.test.ts` (8 tests across `stripReminderText`, `replaceSelfReferences`, `normalizeOracleText`) passes unmodified. Notable cases that stay green: parenthetical-only text → `''`; `'Trample (...) Flying (...)'` → `'Trample  Flying'` (double space preserved — the change does not collapse internal whitespace in the non-empty branch).

**Verification**
- `npm run test:pipeline` — 134 files, 1315 tests pass.
- `npm --prefix app run build` — tsc -b + vite build succeed.

**Note for the next person**
- The two regex passes in the original were intentional but easy to drift; the refactor makes the single strip explicit. If you ever need different normalization for the empty-check vs the final return (e.g. handling other whitespace classes), keep deriving both from `stripped` instead of re-running the paren regex.
- The non-empty branch deliberately does **not** collapse internal whitespace — see the `'Trample  Flying'` test expectation. Some downstream rules anchor on word boundaries that tolerate double spaces; don't "fix" the double space without auditing rule fixtures.
