import { describe, it, expect } from 'vitest';
import { applyFilter, type Filter } from './filter';
import type { Card } from '@shared/types';

function card(overrides: Partial<Card>): Card {
  return {
    oracleId: 'x', name: 'X', set: 't', collectorNumber: '1',
    manaCost: null, cmc: 0, colors: [], colorIdentity: [],
    typeLine: '', types: [], subtypes: [], supertypes: [],
    oracleText: '', keywords: [], power: null, toughness: null,
    rarity: 'common', imageUrl: '', tags: [],
    ...overrides,
  };
}

describe('applyFilter', () => {
  it('returns all cards when filter is empty', () => {
    const cards = [card({ oracleId: 'a' }), card({ oracleId: 'b' })];
    expect(applyFilter(cards, {})).toHaveLength(2);
  });

  it('filters by color (any match)', () => {
    const cards = [
      card({ oracleId: 'red', colors: ['R'] }),
      card({ oracleId: 'blue', colors: ['U'] }),
      card({ oracleId: 'colorless', colors: [] }),
    ];
    const result = applyFilter(cards, { colors: ['R'] });
    expect(result.map((c) => c.oracleId)).toEqual(['red']);
  });

  it('filters by cmcMax', () => {
    const cards = [
      card({ oracleId: 'one', cmc: 1 }),
      card({ oracleId: 'five', cmc: 5 }),
    ];
    expect(applyFilter(cards, { cmcMax: 3 }).map((c) => c.oracleId)).toEqual(['one']);
  });

  it('filters by type (substring on type line)', () => {
    const cards = [
      card({ oracleId: 'creature', types: ['Creature'] }),
      card({ oracleId: 'instant', types: ['Instant'] }),
    ];
    expect(applyFilter(cards, { types: ['Creature'] }).map((c) => c.oracleId))
      .toEqual(['creature']);
  });

  it('filters by oracle text contains (case-insensitive)', () => {
    const cards = [
      card({ oracleId: 'a', oracleText: 'Whenever a creature enters' }),
      card({ oracleId: 'b', oracleText: 'Sacrifice a permanent' }),
    ];
    expect(applyFilter(cards, { text: 'creature' }).map((c) => c.oracleId)).toEqual(['a']);
  });

  it('combines filters with AND semantics', () => {
    const cards = [
      card({ oracleId: 'rcreature', colors: ['R'], cmc: 2, types: ['Creature'] }),
      card({ oracleId: 'rinstant', colors: ['R'], cmc: 2, types: ['Instant'] }),
      card({ oracleId: 'bcreature', colors: ['B'], cmc: 2, types: ['Creature'] }),
    ];
    const f: Filter = { colors: ['R'], types: ['Creature'] };
    expect(applyFilter(cards, f).map((c) => c.oracleId)).toEqual(['rcreature']);
  });
});
