import { describe, it, expect } from 'vitest';
import { typeCounts, manaCurveBuckets } from './deckStats';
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

describe('manaCurveBuckets', () => {
  it('returns an 8-length array of zeros for an empty deck', () => {
    expect(manaCurveBuckets(deck([]), new Map())).toEqual([0, 0, 0, 0, 0, 0, 0, 0]);
  });

  it('buckets non-land cards by cmc, collapsing 7+ into index 7', () => {
    const cards = new Map<string, Card>([
      ['c0', card('c0', ['Creature'], { cmc: 0 })],
      ['c3', card('c3', ['Sorcery'], { cmc: 3 })],
      ['c8', card('c8', ['Creature'], { cmc: 8 })],
      ['c9', card('c9', ['Creature'], { cmc: 9 })],
      ['land', card('land', ['Land'], { cmc: 0 })],
    ]);
    const d = deck([
      { oracleId: 'c0', count: 1 },
      { oracleId: 'c3', count: 2 },
      { oracleId: 'c8', count: 1 },
      { oracleId: 'c9', count: 1 },
      { oracleId: 'land', count: 24 },
    ]);
    expect(manaCurveBuckets(d, cards)).toEqual([1, 0, 0, 2, 0, 0, 0, 2]);
  });
});
