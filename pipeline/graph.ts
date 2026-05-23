// pipeline/graph.ts
import type { Card, InteractionEdge, TagDef } from '../shared/types';

const TRIBE_PREFIX = 'condition.cares_tribe.';

export function buildEdges(cards: Card[], catalog: TagDef[]): InteractionEdge[] {
  const tagDefById = new Map(catalog.map((t) => [t.tagId, t]));
  const edges: InteractionEdge[] = [];
  const seen = new Set<string>();

  // Index cards by every tag they have, regardless of axis. In the same pass,
  // collect the union of creature types each card's `effect.create_creature_token`
  // tags declare, so the tribe-edge gate below is O(1) per (source, target) pair
  // instead of re-scanning source.tags.
  const cardsByTag = new Map<string, Set<string>>();
  const tribesByOracleId = new Map<string, Set<string>>();
  for (const c of cards) {
    for (const t of c.tags) {
      let s = cardsByTag.get(t.tagId);
      if (!s) cardsByTag.set(t.tagId, (s = new Set()));
      s.add(c.oracleId);
      if (t.tagId === 'effect.create_creature_token') {
        const types = (t.metadata as { creatureTypes?: string[] } | undefined)?.creatureTypes;
        if (types && types.length) {
          let tribes = tribesByOracleId.get(c.oracleId);
          if (!tribes) tribesByOracleId.set(c.oracleId, (tribes = new Set()));
          for (const ty of types) tribes.add(ty);
        }
      }
    }
  }

  // Resolve every (effect, trigger-or-condition) pairing, regardless of which
  // side declared it. Normalized so the effect is always the source. Pairings
  // declared on both sides produce the same effect/consumer pair, deduped via
  // the `seen` key below.
  const pairings: Array<{ effectId: string; consumerId: string }> = [];
  for (const tag of catalog) {
    for (const partnerId of tag.pairsWith) {
      const partner = tagDefById.get(partnerId);
      if (!partner) continue;
      const effectId = tag.axis === 'effect' ? tag.tagId : partnerId;
      const consumerId = tag.axis === 'effect' ? partnerId : tag.tagId;
      if (tagDefById.get(effectId)?.axis !== 'effect') continue;
      pairings.push({ effectId, consumerId });
    }
  }

  for (const { effectId, consumerId } of pairings) {
    const sources = cardsByTag.get(effectId);
    const targets = cardsByTag.get(consumerId);
    if (!sources || !targets) continue;
    for (const source of sources) {
      for (const target of targets) {
        if (source === target) continue;
        // Tribe-edge gate: condition.cares_tribe.X edges only form when the
        // source's effect.create_creature_token tag declares the matching
        // creature type in metadata.creatureTypes.
        if (consumerId.startsWith(TRIBE_PREFIX)) {
          const tribe = consumerId.slice(TRIBE_PREFIX.length);
          const sourceTribes = tribesByOracleId.get(source);
          if (!sourceTribes || !sourceTribes.has(tribe)) continue;
        }
        const key = `${source}|${target}|${effectId}|${consumerId}`;
        if (seen.has(key)) continue;
        seen.add(key);
        edges.push({
          source,
          target,
          reason: {
            sourceTagId: effectId,
            targetTagId: consumerId,
            direction: 'source_produces_for_target',
          },
        });
      }
    }
  }

  return edges;
}
