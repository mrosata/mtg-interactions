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

## US-004 — Validate expandChildren child references against the catalog (done 2026-05-23)

**What changed**
- `pipeline/tag-expansion.ts`: when a parent tag's `children[]` references an id that is not in the catalog, `expandChildren` now throws `Error: expandChildren: parent <parentId> declares child <childId> which is not in the catalog` instead of silently pushing a ghost `CardTag` whose `axis` fell back to the parent's axis.
- The `childDef.axis ?? tag.axis` fallback is gone — once the missing-catalog branch throws, `childDef` is always present and we read its real axis directly.
- `pipeline/tag-expansion.test.ts`: replaced the legacy "ignores parent tags that reference unknown child ids gracefully" case (which asserted the old silent-emit behavior) with "throws when a parent declares a child id missing from the catalog" (asserts the new throw and matches the parent+child ids in the message via regex). Test count stays at 5.

**Why throw instead of log-and-skip**
- `pipeline/catalog.test.ts` already enforces "every child id referenced in a parent.children list exists in the catalog" at test time, so the throw is a defensive runtime guard. If it ever fires in production, the catalog is genuinely inconsistent and we want the build to die loudly rather than emit a card-tag stream where some entries have the wrong axis.

**Verification**
- `npm run test:pipeline` — 134 files, 1315 tests pass.
- `npm run build:cards -- --set tdm` — 277 cards / 271 tagged / 4275 edges (byte-identical to the US-001 baseline; no live parent-child pair in the current catalog references a missing id, so the throw branch is only hit by the new unit test).
- `npm --prefix app run build` — tsc -b + vite build succeed.

**Note for the next person**
- If you add a new parent tag with `children: [...]` and forget to ship the child rule, **two** things will scream at you: the catalog consistency test fails at `npm run test:pipeline`, and any card-pipeline run that hits the parent throws from `expandChildren`. Both are intentional — don't soften either one into a warning.
- The `axis` field on a child tag now strictly comes from the child's own `TagDef`. If you're tempted to special-case a child that should inherit the parent's axis, fix the catalog (give the child the correct axis) rather than reintroducing the `?? tag.axis` fallback.

## US-005 — Move hasCachedSet declaration below the import block in pipeline/index.ts (done 2026-05-23)

**What changed**
- `pipeline/index.ts`: `hasCachedSet` was previously declared at lines 10-12, sandwiched between two groups of imports (`node:fs` / `node:path` above it, then `./normalize` / `./rules` / `./catalog` / etc. below it). Moved the function so all 12 imports are contiguous at the top of the file; `hasCachedSet` now sits as a single declaration block immediately after the last import.

**Behavior preservation**
- Pure source-order cleanup — no behavior change. The function body, the call site in `main()`, and `DEFAULT_CACHE_DIR`/`existsSync`/`join` resolution are untouched.

**Verification**
- `npm run test:pipeline` — 134 files, 1315/1315 tests pass.
- `npm --prefix app run build` — tsc -b + vite build succeed.

**Note for the next person**
- The remaining items in the PRD (US-006 onward) move into typing, app caching, and UI deduplication — the easy "shape" cleanups (US-001 through US-005) are now done. US-006 (TagMetadataMap) is the natural next step since it removes the `as { creatureTypes?: string[] }` cast that US-002 left in place when it switched the tribe gate to a pre-computed map.

## US-006 — Type tag metadata via a per-tag TagMetadataMap (done 2026-05-23)

**What changed**
- `shared/types.ts`:
  - Added `TagMetadataMap` interface — the per-tag-id registry of structured metadata shapes. Initial entry: `'effect.create_creature_token': { creatureTypes: string[] }`.
  - Made `CardTag` generic over `TagId extends string = string`. The `metadata` field is typed as `TagMetadataMap[TagId]` when `TagId` is a key of the map, otherwise `Record<string, unknown>`.
  - Added `hasTagId<T extends keyof TagMetadataMap>(tag, tagId): tag is CardTag<T>` — a type predicate consumers use to narrow a `CardTag` to the specific typed variant.
- `pipeline/graph.ts`:
  - Inner-loop tribe-types aggregation now uses `if (hasTagId(t, 'effect.create_creature_token'))` and reads `t.metadata?.creatureTypes` (typed `string[] | undefined`) directly. The `(t.metadata as { creatureTypes?: string[] } | undefined)` cast is gone.

**Why generic + predicate, not discriminated union**
- Tried a discriminated union (`CardTagKnown | CardTagDefault`) first: TypeScript can't narrow away the open `tagId: string` branch when you check a literal, so `tag.metadata` still resolves to `{ creatureTypes: string[] } | Record<string, unknown>` and you're back to a cast.
- Generic with a `hasTagId` predicate sidesteps that: the predicate explicitly returns `tag is CardTag<T>` and the conditional metadata type then resolves to the concrete `TagMetadataMap[T]` for the narrowed scope.

**Backward compat — what didn't change**
- Every consumer that imports `CardTag` without a generic argument (`CardTag[]`, `tags: CardTag[]`, `function f(tag: CardTag)`) defaults to `CardTag<string>`, whose `metadata` is the open `Record<string, unknown>` — identical to the pre-change shape.
- `pipeline/rules/runner.ts` still pushes `{ tagId: rule.id, ..., metadata: result.metadata }` where `rule.id` is `string` and `result.metadata` is `Record<string, unknown>`. No code change needed.
- `pipeline/rules/effect.create_creature_token.ts` returns a `TagMatch` (rule-side type, separate from `CardTag`), which keeps its `metadata?: Record<string, unknown>`. No code change needed.
- `pipeline/tag-expansion.ts` builds `CardTag<string>` for child tags. No code change needed.
- `shared/types.test.ts`'s `expectTypeOf(c.tags).toEqualTypeOf<CardTag[]>()` still passes because `CardTag[]` resolves to `CardTag<string>[]` (the default).

**Verification**
- `npm run test:pipeline` — 134 files, 1315/1315 tests pass.
- `npm --prefix app run build` — tsc -b + vite build succeed (no app-side type breakage).
- `npm run build:cards -- --set tdm` — 277 cards / 271 tagged / 4275 edges (byte-identical to the US-001/US-004 baselines).

**Note for the next person**
- To add typed metadata for a new tag, add an entry to `TagMetadataMap` in `shared/types.ts` and use `hasTagId(tag, '<new.id>')` at the consumer call site. Don't reintroduce `tag.metadata as { ... }` casts — they defeat the whole point of the map.
- The rule-side type (`TagMatch.metadata: Record<string, unknown>`) is intentionally unchanged. Rules emit metadata loosely; only consumers narrow on tagId. If you want stricter rule-side typing too, that's a follow-up — it would require touching every rule that emits metadata.
- `effect.has_first_strike` still emits `{ doubleStrike: true }` metadata and is **not** in `TagMetadataMap`. The graph builder doesn't consume that metadata, so there's no consumer cast to remove. If a future consumer reads `doubleStrike`, add the entry then.

## US-008 — Log hydration errors in graphStore (done 2026-05-23)

**What changed**
- `app/src/stores/graphStore.ts`: `hydrate` previously swallowed both failure paths silently — the non-OK response branch just flipped status to `'error'`, and the outer `try { } catch { }` was bare. Both now log first.
  - Non-OK response: `console.error('[graphStore] hydrate failed: response not ok', resp.status, resp.statusText)`.
  - Outer catch: bound the error (`catch (err)`) and `console.error('[graphStore] hydrate failed:', err)`.
- `app/src/stores/graphStore.test.ts`: the existing `'sets status to error on fetch failure'` test now (a) sets `statusText: 'Internal Server Error'` on the mocked 500, (b) spies on `console.error` with a `mockImplementation` to keep the assertion output clean, and (c) asserts the spy was called with the exact 3-arg log shape. That locks in the non-OK log under regression and keeps the test runner output noise-free.

**Scope choices**
- US-007 (artifact cache wiring) sits right behind this in priority and **will** add code paths that can throw (Dexie read, schema mismatch). Landing the logging first means when US-007 lands you'll see the actual error, not a silent `status: 'error'`.
- The catch branch is not explicitly tested — provoking it would require breaking JSON parsing or the post-fetch mapping in a way that's far enough from the public API that the test mostly exercises mock plumbing. The non-OK assertion is enough to lock the log-then-set-error ordering; the catch branch is a one-liner that mirrors it. If you wanted to test it, mock `fetch` to return `{ ok: true, json: async () => { throw new Error('boom'); } }` and assert the spy got `'[graphStore] hydrate failed:'` + an Error — that's the smallest reasonable case if a future bug demands coverage.
- Did **not** touch the silent `db.artifactCache.put(...).catch(() => undefined)` — that's intentional fire-and-forget cache writes; surfacing those would be a different (and probably wrong) design choice.

**Verification**
- `npm --prefix app test` — 22 files, 129/129 tests pass.
- `npm --prefix app run build` — tsc -b + vite build succeed.

**Note for the next person**
- US-007 is up next. The hydrate function now has clean failure logs; when you add the IndexedDB read path, route any Dexie errors through the same `catch (err) { console.error('[graphStore] hydrate failed:', err); ... }` shape so the diagnostics stay consistent. Don't introduce a separate `[graphStore] cache miss:` log for the *expected* cache-miss case — that's not an error, that's the happy path on first load or after a `ruleVersion` bump.
- If you ever need to silence the fetch-failure log in a test (e.g. parameterized tests that intentionally probe error paths), use the same `vi.spyOn(console, 'error').mockImplementation(() => {})` pattern shown in `graphStore.test.ts` — don't stub `console.error` globally in `setup.ts`; that would hide real errors elsewhere.
