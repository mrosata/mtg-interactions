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
