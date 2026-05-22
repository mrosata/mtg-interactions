// pipeline/index.ts
import { resolve } from 'node:path';
import type { Artifact, Card } from '../shared/types';
import { STANDARD_SET_CODES } from '../shared/sets';
import { fetchSetFromScryfall } from './fetch';
import { normalizeOracleText } from './normalize';
import { applyRules } from './rules/runner';
import { allRules } from './rules';
import { tagCatalog, RULE_VERSION } from './catalog';
import { buildEdges } from './graph';
import { mergeCardsAcrossSets } from './merge';
import { writeArtifact } from './emit';

type Args = { sets: string[]; out?: string; outName: string };

function parseArgs(argv: string[]): Args {
  const standardIdx = argv.indexOf('--standard');
  const setsIdx = argv.indexOf('--sets');
  const setIdx = argv.indexOf('--set');
  const outIdx = argv.indexOf('--out');
  const out = outIdx !== -1 ? argv[outIdx + 1] : undefined;

  if (standardIdx !== -1) {
    return { sets: STANDARD_SET_CODES, out, outName: 'standard' };
  }
  if (setsIdx !== -1) {
    const raw = argv[setsIdx + 1];
    if (!raw) throw new Error('--sets requires a comma-separated list');
    const sets = raw.split(',').map((s) => s.trim().toLowerCase()).filter(Boolean);
    if (sets.length === 0) throw new Error('--sets list is empty');
    return { sets, out, outName: sets.length === 1 ? sets[0]! : 'multi' };
  }
  if (setIdx !== -1) {
    const code = argv[setIdx + 1];
    if (!code) throw new Error('--set requires a code');
    const set = code.toLowerCase();
    return { sets: [set], out, outName: set };
  }
  throw new Error('Missing required argument: --set <code>, --sets <a,b,c>, or --standard');
}

function tagCards(cards: Card[]): Card[] {
  return cards.map((c) => {
    const normalized = normalizeOracleText(c.oracleText, c.name);
    const tags = applyRules(normalized, allRules);
    return { ...c, tags };
  });
}

async function main() {
  const { ensureWarmed } = await import('./rules');
  await ensureWarmed();
  const args = parseArgs(process.argv.slice(2));

  const fetched: Card[] = [];
  for (let i = 0; i < args.sets.length; i++) {
    const setCode = args.sets[i]!;
    if (i > 0) await new Promise((r) => setTimeout(r, 120));
    console.log(`Fetching set ${setCode} from Scryfall...`);
    const rawCards = await fetchSetFromScryfall(setCode);
    console.log(`  → ${rawCards.length} cards`);
    fetched.push(...rawCards);
  }

  const merged = mergeCardsAcrossSets(fetched);
  if (args.sets.length > 1) {
    console.log(`Deduplicated to ${merged.length} unique cards across ${args.sets.length} sets`);
  }

  console.log('Tagging cards with rule extractor...');
  const taggedCards = tagCards(merged);
  const taggedCount = taggedCards.filter((c) => c.tags.length > 0).length;
  console.log(`  → ${taggedCount} of ${taggedCards.length} cards have at least one tag`);

  console.log('Building interaction graph...');
  const edges = buildEdges(taggedCards, tagCatalog);
  console.log(`  → ${edges.length} edges`);

  const artifact: Artifact = {
    cards: taggedCards,
    edges,
    tagCatalog,
    generatedAt: new Date().toISOString(),
    sourceSet: args.outName,
    sourceSets: args.sets,
    ruleVersion: RULE_VERSION,
  };

  const outPath = args.out ?? resolve(process.cwd(), `app/public/data/cards-${args.outName}.json`);
  console.log(`Writing artifact to ${outPath}`);
  await writeArtifact(outPath, artifact);
  console.log('Done.');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
