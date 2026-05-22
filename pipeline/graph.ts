// pipeline/graph.ts
import type { Card, InteractionEdge, TagDef } from '../shared/types';

export function buildEdges(cards: Card[], catalog: TagDef[]): InteractionEdge[] {
  const tagDefById = new Map(catalog.map((t) => [t.tagId, t]));
  const edges: InteractionEdge[] = [];
  const seen = new Set<string>(); // dedupe key: source|target|sourceTag|targetTag

  // Index: for each non-effect tagId (trigger or condition), which cards have it?
  // These are the "consumer" side of an interaction — they receive what an effect produces.
  const consumerIndex = new Map<string, Set<string>>();
  for (const c of cards) {
    for (const t of c.tags) {
      if (t.axis === 'effect') continue;
      let set = consumerIndex.get(t.tagId);
      if (!set) {
        set = new Set();
        consumerIndex.set(t.tagId, set);
      }
      set.add(c.oracleId);
    }
  }

  for (const source of cards) {
    const effectTags = source.tags.filter((t) => t.axis === 'effect');
    const uniqueEffectIds = new Set(effectTags.map((t) => t.tagId));
    for (const effectId of uniqueEffectIds) {
      const tagDef = tagDefById.get(effectId);
      if (!tagDef) continue;
      for (const triggerId of tagDef.pairsWith) {
        const targets = consumerIndex.get(triggerId);
        if (!targets) continue;
        for (const targetOracleId of targets) {
          if (targetOracleId === source.oracleId) continue;
          const key = `${source.oracleId}|${targetOracleId}|${effectId}|${triggerId}`;
          if (seen.has(key)) continue;
          seen.add(key);
          edges.push({
            source: source.oracleId,
            target: targetOracleId,
            reason: {
              sourceTagId: effectId,
              targetTagId: triggerId,
              direction: 'source_produces_for_target',
            },
          });
        }
      }
    }
  }

  return edges;
}
