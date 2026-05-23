import type { Card } from '@shared/types';
import type { Deck } from './db';

export const TYPE_ORDER = [
  'Creature',
  'Planeswalker',
  'Instant',
  'Sorcery',
  'Artifact',
  'Enchantment',
  'Battle',
  'Land',
] as const;

export type DeckType = (typeof TYPE_ORDER)[number];

function primaryType(card: Card): DeckType | null {
  for (const t of TYPE_ORDER) {
    if (card.types.includes(t)) return t;
  }
  return null;
}

export function typeCounts(
  deck: Deck,
  cards: Map<string, Card>,
): Partial<Record<DeckType, number>> {
  const out: Partial<Record<DeckType, number>> = {};
  for (const entry of deck.cards) {
    const card = cards.get(entry.oracleId);
    if (!card) continue;
    const t = primaryType(card);
    if (!t) continue;
    out[t] = (out[t] ?? 0) + entry.count;
  }
  return out;
}

export function manaCurveBuckets(
  deck: Deck,
  cards: Map<string, Card>,
): number[] {
  const buckets = new Array(8).fill(0);
  for (const entry of deck.cards) {
    const card = cards.get(entry.oracleId);
    if (!card) continue;
    if (card.types.includes('Land')) continue;
    const idx = Math.min(7, card.cmc);
    buckets[idx] += entry.count;
  }
  return buckets;
}
