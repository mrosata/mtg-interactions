import { describe, it, expect } from 'vitest';
import { rule } from './effect.sacrifice_artifact';
import type { Card } from '../../shared/types';

function card(types: string[], oracleText: string): Card {
  return {
    oracleId: 'x', name: 'X', set: 's', printings: ['s'], collectorNumber: '1',
    manaCost: null, cmc: 0, colors: [], colorIdentity: [], typeLine: types.join(' '),
    types, subtypes: [], supertypes: [], oracleText,
    keywords: [], power: null, toughness: null, rarity: 'common', imageUrl: '',
    tags: [],
  };
}

describe('effect.sacrifice_artifact', () => {
  it.each([
    ['sacrifice an artifact'],
    ['sacrifice another artifact'],
    ['sacrifice target artifact'],
    ['sacrifice two artifacts'],
    ['sacrifice a permanent'],
    ['sacrifice a nonland permanent'],
    ['sacrifice a noncreature permanent'],
    // Artifact-subtype sacrifice — Greta, Hollow Scavenger, etc.
    ['sacrifice a food'],
    ['sacrifice a treasure'],
    ['sacrifice three treasures'],
    ['sacrifice a clue'],
    ['sacrifice target equipment'],
    ['sacrifice a vehicle'],
    ['sacrifice a blood'],
    ['sacrifice a map'],
    ['sacrifice a powerstone'],
  ])('matches: %s', (text) => {
    expect(rule.match!(text)).toBeTruthy();
  });

  it.each([
    ['sacrifice a nonartifact permanent'],
    ['sacrifice a creature'],
    ['sacrifice a land'],
    ['destroy target artifact'],
  ])('does not match: %s', (text) => {
    expect(rule.match!(text)).toBe(false);
  });

  // Regression: Eriette's Tempting Apple — Artifact-Food whose oracle has
  // "{2}, {T}, Sacrifice __SELF__: ..." as an activation cost. The self-sac
  // doesn't say "sacrifice an artifact", so text-only matching misses it; the
  // matchCard branch fills the gap by combining type_line with self-sac text.
  it('matchCard: fires on self-sac when card type includes Artifact', () => {
    const c = card(['Artifact'], '{2}, {t}, sacrifice __self__: you gain 3 life');
    expect(rule.matchCard!(c, c.oracleText)).toBeTruthy();
  });

  it('matchCard: does not fire on self-sac when card is not an Artifact', () => {
    const c = card(['Creature'], '{2}, {t}, sacrifice __self__: you gain 3 life');
    expect(rule.matchCard!(c, c.oracleText)).toBe(false);
  });

  it('matchCard: does not fire on Artifact without self-sac', () => {
    const c = card(['Artifact'], '{t}: add one mana of any color');
    expect(rule.matchCard!(c, c.oracleText)).toBe(false);
  });
});
