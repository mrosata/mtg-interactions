// pipeline/rules/effect.ramp_nonland.test.ts
import { describe, it, expect } from 'vitest';
import { rule } from './effect.ramp_nonland';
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

describe('effect.ramp_nonland', () => {
  it.each([
    [['Creature'], '{t}: add {g}.'],
    [['Creature'], '{t}: add one mana of any color.'],
    [['Artifact'], '{t}: add {c}.'],
    [['Enchantment'], 'at the beginning of your upkeep, add {g}{g}.'],
    [['Artifact', 'Creature'], '{t}: add {w} or {u}.'],
  ])('matches non-land cards that add mana: %j / %s', (types, oracle) => {
    // matchCard receives (card, normalizedText) — pass the same text as both for the test
    expect(rule.matchCard!(card(types, oracle), oracle)).toBeTruthy();
  });

  it.each([
    [['Land'], '{t}: add {g}.'],
    [['Land'], '{t}: add one mana of any color.'],
    [['Basic', 'Land'], '{t}: add {w}.'],
  ])('does not match lands even if they add mana: %j', (types) => {
    expect(rule.matchCard!(card(types, '{t}: add {g}.'), '{t}: add {g}.')).toBe(false);
  });

  it.each([
    [['Creature'], '{t}: target creature gets +1/+1 until end of turn.'],
    [['Creature'], 'this creature deals 2 damage to any target.'],
    [['Sorcery'], 'draw three cards.'],
    [['Creature'], 'spend this mana only to cast spells with mana value 5 or greater.'], // restriction clause without "add"
  ])('does not match non-mana effects: %j / %s', (types, oracle) => {
    expect(rule.matchCard!(card(types, oracle), oracle)).toBe(false);
  });
});
