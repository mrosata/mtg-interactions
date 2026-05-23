import { describe, it, expect } from 'vitest';
import { typeCounts } from './deckStats';
import type { Card } from '@shared/types';
import type { Deck } from './db';

function card(id: string, types: string[], opts: Partial<Card> = {}): Card {
  return {
    oracleId: id, name: id, set: 't', printings: ['t'], collectorNumber: '1',
    manaCost: null, cmc: 0, colors: [], colorIdentity: [],
    typeLine: '', types, subtypes: [], supertypes: [],
    oracleText: '', keywords: [], power: null, toughness: null,
    rarity: 'common', imageUrl: '', tags: [],
    ...opts,
  };
}

function deck(entries: { oracleId: string; count: number }[]): Deck {
  return {
    id: 'd', name: 'd', format: 'standard',
    cards: entries, createdAt: 0, updatedAt: 0,
  };
}

describe('typeCounts', () => {
  it('returns empty object for an empty deck', () => {
    expect(typeCounts(deck([]), new Map())).toEqual({});
  });

  it('counts by primary type, respecting TYPE_ORDER', () => {
    const cards = new Map<string, Card>([
      ['bear', card('bear', ['Creature'])],
      ['bolt', card('bolt', ['Instant'])],
      ['gear', card('gear', ['Artifact', 'Creature'])], // Creature wins
    ]);
    const d = deck([
      { oracleId: 'bear', count: 4 },
      { oracleId: 'bolt', count: 3 },
      { oracleId: 'gear', count: 2 },
    ]);
    expect(typeCounts(d, cards)).toEqual({ Creature: 6, Instant: 3 });
  });

  it('skips cards missing from the map', () => {
    const cards = new Map<string, Card>([
      ['bear', card('bear', ['Creature'])],
    ]);
    const d = deck([
      { oracleId: 'bear', count: 4 },
      { oracleId: 'ghost', count: 1 },
    ]);
    expect(typeCounts(d, cards)).toEqual({ Creature: 4 });
  });
});
