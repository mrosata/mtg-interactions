import { describe, it, expect } from 'vitest';
import type { Card } from '../../shared/types';
import { rule } from './trigger.creature_leaves_battlefield';

function makeCard(overrides: Partial<Card>): Card {
  return {
    oracleId: 'oid', name: '', set: '', printings: [], collectorNumber: '', manaCost: null, cmc: 0,
    colors: [], colorIdentity: [], typeLine: '', types: [], subtypes: [], supertypes: [],
    oracleText: '', keywords: [], power: null, toughness: null, rarity: 'common', imageUrl: '',
    tags: [], ...overrides,
  };
}

describe('trigger.creature_leaves_battlefield', () => {
  it.each([
    ['whenever a creature leaves the battlefield'],
    ['whenever another creature you control leaves the battlefield'],
    ['when an enchanted creature leaves the battlefield'],
  ])('text-matches: %s', (text) => {
    expect(rule.match!(text)).toBeTruthy();
  });

  it.each([
    ['whenever an artifact leaves the battlefield'],
    ['whenever an enchantment leaves the battlefield'],
    ['when a creature you control dies'],     // dies is a separate trigger
    ['whenever a permanent leaves the battlefield'], // broad parent's job
  ])('text does not match: %s', (text) => {
    expect(rule.match!(text)).toBe(false);
  });

  it('matchCard: SELF trigger on a creature card', () => {
    const card = makeCard({ types: ['creature'] });
    const normalizedText = 'when __self__ leaves the battlefield, draw a card';
    expect(rule.matchCard!(card, normalizedText)).toBeTruthy();
  });

  it('matchCard: SELF trigger on a non-creature card does NOT match', () => {
    const card = makeCard({ types: ['enchantment'] });
    const normalizedText = 'when __self__ leaves the battlefield, draw a card';
    expect(rule.matchCard!(card, normalizedText)).toBe(false);
  });

  it('matchCard: SELF trigger on an artifact-creature DOES match (multi-type)', () => {
    const card = makeCard({ types: ['artifact', 'creature'] });
    const normalizedText = 'when __self__ leaves the battlefield, draw a card';
    expect(rule.matchCard!(card, normalizedText)).toBeTruthy();
  });
});
