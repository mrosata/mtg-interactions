// pipeline/graph.ts
import type { Card, InteractionEdge, TagDef } from '../shared/types';

export function buildEdges(cards: Card[], catalog: TagDef[]): InteractionEdge[] {
  const tagDefById = new Map(catalog.map((t) => [t.tagId, t]));
  const edges: InteractionEdge[] = [];
  const seen = new Set<string>(); // dedupe key: source|target|sourceTag|targetTag

  // Index: for each trigger tagId, which cards have it?
  const triggerIndex = new Map<string, Set<string>>();
  for (const c of cards) {
    for (const t of c.tags) {
      if (t.axis !== 'trigger') continue;
      let set = triggerIndex.get(t.tagId);
      if (!set) {
        set = new Set();
        triggerIndex.set(t.tagId, set);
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
        const targets = triggerIndex.get(triggerId);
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
