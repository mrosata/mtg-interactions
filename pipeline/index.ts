// pipeline/index.ts
import { resolve } from 'node:path';
import type { Artifact, Card } from '../shared/types';
import { fetchSetFromScryfall } from './fetch';
import { normalizeOracleText } from './normalize';
import { applyRules } from './rules/runner';
import { allRules } from './rules';
import { tagCatalog, RULE_VERSION } from './catalog';
import { buildEdges } from './graph';
import { writeArtifact } from './emit';

function parseArgs(argv: string[]): { set: string; out?: string } {
  const setIdx = argv.indexOf('--set');
  if (setIdx === -1 || !argv[setIdx + 1]) {
    throw new Error('Missing required argument: --set <code>');
  }
  const set = argv[setIdx + 1].toLowerCase();
  const outIdx = argv.indexOf('--out');
  const out = outIdx !== -1 ? argv[outIdx + 1] : undefined;
  return { set, out };
}

function tagCards(cards: Card[]): Card[] {
  return cards.map((c) => {
    const normalized = normalizeOracleText(c.oracleText, c.name);
    const tags = applyRules(normalized, allRules);
    return { ...c, tags };
  });
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  console.log(`Fetching set ${args.set} from Scryfall...`);
  const rawCards = await fetchSetFromScryfall(args.set);
  console.log(`  → ${rawCards.length} cards`);

  console.log('Tagging cards with rule extractor...');
  const taggedCards = tagCards(rawCards);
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
    sourceSet: args.set,
    ruleVersion: RULE_VERSION,
  };

  const outPath = args.out ?? resolve(process.cwd(), `app/public/data/cards-${args.set}.json`);
  console.log(`Writing artifact to ${outPath}`);
  await writeArtifact(outPath, artifact);
  console.log('Done.');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
