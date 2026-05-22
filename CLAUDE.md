# mtg-graph

MTG card interaction graph. A build-time Node pipeline ingests one Standard set from Scryfall, runs regex extractors, and emits a JSON artifact. A React/Vite SPA loads that artifact into an in-memory `graphology` graph and serves browsing, interaction lookup, and deck building. No backend.

**Design spec:** `/Users/Dada/mtg-tooltip-extension/docs/superpowers/specs/2026-05-21-mtg-graph-db-design.md`
**Implementation plan:** `/Users/Dada/mtg-tooltip-extension/docs/superpowers/plans/2026-05-21-mtg-graph-db-v0.1.md`
(Both live in a sibling repo because the spec/plan was authored there. The plan is a v0.1 snapshot — the code is authoritative for current state.)

## Layout

```
pipeline/        Node + TS. Fetch → normalize → tag → graph → emit. Run at build time.
  rules/         One file per rule (regex extractor) + paired .test.ts. Registry in index.ts.
  catalog.ts     TagDef[] with pairsWith — defines which tags become graph edges.
  fixtures/      Hand-crafted ~5-card fixture used by unit + e2e pipeline tests.
shared/          Types shared by pipeline and app (Card, CardTag, TagDef, InteractionEdge, Artifact).
app/             Vite + React + TS SPA. Reads the artifact from /data/cards-<SET>.json at startup.
  src/stores/    Zustand stores. graphStore = read-only after hydration. deckStore = persisted via Dexie.
  src/lib/       Pure logic (filter, traversal, legality, deckExport, Dexie schema).
  src/components/ UI components. CardDetailDrawer is the right-side flyout. DeckPanel is the rail.
  src/pages/     BrowserPage, DecksPage, DeckPage (three routes, no nesting).
  tests/e2e/     Playwright smoke test.
```

## Commands

From repo root:
- `npm test` — pipeline + shared types
- `npm run build:cards -- --set <CODE>` — single set → `app/public/data/cards-<CODE>.json`
- `npm run build:cards -- --sets a,b,c` — multiple sets, merged + deduped by `oracleId` → `cards-multi.json` (or `cards-<code>.json` if a single code is given)
- `npm run build:cards -- --standard` — all 15 Standard sets (see `shared/sets.ts`) → `cards-standard.json`. This is what the app loads by default.

From `app/`:
- `npm test` — app unit + component tests
- `npm run dev` — Vite dev server on :5173
- `npm run e2e` — Playwright smoke
- `npm run build` — production bundle

## Conventions

- **`oracleId` is the primary key everywhere.** Stable across reprints. Edges, deck card entries, traversal — all keyed on it. When a card is in multiple Standard sets (e.g. FDN reprints from BLB), the merge step keeps the first-seen printing's `set`/`imageUrl`/`collectorNumber` and records all set codes in `printings: string[]`. Set filtering matches against `printings`.
- **Rules target normalized text.** Oracle text is lowercased, reminder text stripped, `~` and the card's own name replaced with `__SELF__` before any rule runs. Don't write regex against raw card text.
- **Adding a new interaction relationship:** edit `pipeline/catalog.ts` and add the tag id to the relevant `pairsWith` array. No code change needed.
- **Adding a new tag:** create `pipeline/rules/<axis>.<id>.ts` and `.test.ts`, register in `pipeline/rules/index.ts`, add a matching entry to `tagCatalog` in `catalog.ts`. The catalog consistency test will fail until both sides agree.
- **Mana cost rendering:** use the `<ManaCost>` component. Don't render `manaCost` strings as plain text — they contain `{X}` symbols.
- **TypeScript `noUncheckedIndexedAccess: true`** is on across the repo. Array/Map index access returns `T | undefined`. Common cause of test-only TS errors that vitest happily runs through; address with explicit checks or non-null assertions where the invariant is obvious.

## Gotchas

- **The artifact is gitignored.** A fresh checkout won't have `cards-standard.json`. Run `npm run build:cards -- --standard` before `npm run dev`. The app shows a "Failed to load card data" error otherwise. The single-set form (`--set tdm`) still works if you want a smaller artifact for local debugging; override `VITE_SET_CODE=tdm` to load it.
- **Multi-face cards (DFCs, MDFCs, adventures):** Scryfall puts oracle text on `card_faces[]` rather than the top level. `stripScryfallCard` concatenates the faces with `\n\n`. True per-face splitting (separate records sharing `oracleId`) is deferred to v0.2.
- **`fake-indexeddb`** is loaded in `app/tests/setup.ts` for jsdom Dexie testing. Don't remove the import or deckStore tests will silently no-op.
- **`globals: true`** in `app/vite.config.ts`'s `test` block is required so React Testing Library's auto-cleanup runs between tests. Removing it makes component tests interfere with each other.
- **Don't run `prettier --write .` casually.** Editors sometimes auto-format unrelated files; verify `git status` before committing and `git checkout` any file you didn't intend to change.
- **`pipeline/index.ts` has top-level await via `main()`.** It is a CLI, not a module. Don't import from it.
- **Pipeline tests cover rule regexes against fixture text, not real card text.** When a real card surfaces a rule miss, fix the rule in `<id>.ts` + add a regression case to `<id>.test.ts` referencing the actual card's normalized oracle text.

## Architecture invariants

- **Pipeline is the source of truth for graph structure.** The app is a read-only viewer over the artifact, plus user-scoped deck state. Rebuilds are cheap and reproducible.
- **`ruleVersion`** in the artifact lets the client invalidate IndexedDB caches when the rule set changes. Bump it in `pipeline/catalog.ts` when rules change in ways that should force a re-hydration.
- **No backend in v0.1.** When user accounts / shared decks come in (v0.5+), a thin Postgres-backed API drops in behind a single data-access module. Don't anticipate that today.

## Stage 2+ deferred

- **LLM verification (Nova Lite)** of regex tags with a diff UI for review — v0.2.
- **Multi-card synergy ranking** ("given this deck, what cards interact best?") — v0.3.
- **Expansion beyond Standard** (Modern, Pioneer, all-of-MTG) — v0.4. If `graphology` stops being snappy past ~5k cards, swap the storage layer to `sql.js` (the data-access interface should stay the same).

## Style and TDD

- TDD for pipeline rules and pure logic (filter, traversal, legality, deckExport, stores). Test → red → impl → green → commit.
- Component tests with React Testing Library for the few headline components (FilterPanel, InteractionsPanel, DeckPanel). Don't snapshot whole DOMs — assert on visible text and roles.
- Don't add error handling for impossible scenarios. The pipeline trusts Scryfall's shape; the app trusts the pipeline's artifact.
- Don't add comments that just describe the next line. Add comments only when there's a non-obvious *why*.
