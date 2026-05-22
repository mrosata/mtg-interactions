import { describe, it, expect } from 'vitest';
import { applyFilter, type Filter } from './filter';
import type { Card } from '@shared/types';

function card(overrides: Partial<Card>): Card {
  return {
    oracleId: 'x', name: 'X', set: 't', printings: ['t'], collectorNumber: '1',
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

  it('filters by set (matches against printings)', () => {
    const cards = [
      card({ oracleId: 'a', set: 'blb', printings: ['blb'] }),
      card({ oracleId: 'b', set: 'fdn', printings: ['fdn'] }),
      card({ oracleId: 'c', set: 'blb', printings: ['blb', 'fdn'] }),
    ];
    expect(applyFilter(cards, { sets: ['fdn'] }).map((c) => c.oracleId))
      .toEqual(['b', 'c']);
  });

  it('returns all cards when sets filter is empty array', () => {
    const cards = [
      card({ oracleId: 'a', set: 'blb', printings: ['blb'] }),
      card({ oracleId: 'b', set: 'fdn', printings: ['fdn'] }),
    ];
    expect(applyFilter(cards, { sets: [] })).toHaveLength(2);
  });

  it('filters by tag id (requires single tag match)', () => {
    const cards = [
      card({ oracleId: 'a', tags: [{ tagId: 'effect.create_token', axis: 'effect', evidence: '' }] }),
      card({ oracleId: 'b', tags: [{ tagId: 'effect.deals_damage', axis: 'effect', evidence: '' }] }),
      card({ oracleId: 'c', tags: [] }),
    ];
    expect(applyFilter(cards, { tags: ['effect.create_token'] }).map((c) => c.oracleId))
      .toEqual(['a']);
  });

  it('filters by tag id with AND semantics across multiple tags', () => {
    const cards = [
      card({
        oracleId: 'both',
        tags: [
          { tagId: 'effect.create_token', axis: 'effect', evidence: '' },
          { tagId: 'effect.deals_damage', axis: 'effect', evidence: '' },
        ],
      }),
      card({
        oracleId: 'only_token',
        tags: [{ tagId: 'effect.create_token', axis: 'effect', evidence: '' }],
      }),
      card({
        oracleId: 'only_damage',
        tags: [{ tagId: 'effect.deals_damage', axis: 'effect', evidence: '' }],
      }),
    ];
    expect(
      applyFilter(cards, { tags: ['effect.create_token', 'effect.deals_damage'] }).map((c) => c.oracleId),
    ).toEqual(['both']);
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
