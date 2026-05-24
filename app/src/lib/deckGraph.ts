import type { Card, Color, InteractionEdge } from '@shared/types';
import { familyFor, type FamilyId } from './tagFamilies';

export const MAX_CANDIDATES = 50;
const WEIGHT_DIMINISH = 0.3;
const BREADTH_BONUS = 0.2;

export type FilterState = {
  offFamilies: Set<FamilyId>;
  onColors: Set<Color>;
};

export type CandidateScoreInput = {
  candidate: Card;
  /** Map of `${idA}|${idB}` (sorted) → all edges between that pair. */
  edgesByPair: Map<string, InteractionEdge[]>;
  deckOracleIds: Set<string>;
  filters: FilterState;
};

function edgeFamily(e: InteractionEdge): FamilyId | undefined {
  // Use the source tag's family — pipeline pairings are family-coherent.
  return familyFor(e.reason.sourceTagId)?.id;
}

function colorAllowed(card: Card, onColors: Set<Color>): boolean {
  // Option B: card's color identity must be a SUBSET of toggled-on colors.
  for (const c of card.colorIdentity) {
    if (!onColors.has(c)) return false;
  }
  return true;
}

export function scoreCandidate(input: CandidateScoreInput): number {
  const { candidate, edgesByPair, deckOracleIds, filters } = input;
  if (!colorAllowed(candidate, filters.onColors)) return 0;

  type FamilyAcc = { count: number; deckIds: Set<string> };
  const byFamily = new Map<FamilyId, FamilyAcc>();

  for (const [pairKey, edges] of edgesByPair) {
    const [a, b] = pairKey.split('|');
    if (a !== candidate.oracleId && b !== candidate.oracleId) continue;
    const deckId = a === candidate.oracleId ? b : a;
    if (!deckId || !deckOracleIds.has(deckId)) continue;

    for (const e of edges) {
      const fam = edgeFamily(e);
      if (!fam || filters.offFamilies.has(fam)) continue;
      const acc = byFamily.get(fam) ?? { count: 0, deckIds: new Set<string>() };
      acc.count += 1;
      acc.deckIds.add(deckId);
      byFamily.set(fam, acc);
    }
  }

  let total = 0;
  for (const { count, deckIds } of byFamily.values()) {
    const weight = 1 + WEIGHT_DIMINISH * (count - 1);
    const breadth = 1 + BREADTH_BONUS * (deckIds.size - 1);
    total += weight * breadth;
  }
  return total;
}
