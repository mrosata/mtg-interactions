import { describe, it, expect } from 'vitest';
import { rule } from './effect.sacrifice_creature';
import type { Card } from '../../shared/types';

function card(types: string[], oracleText = ''): Card {
  return {
    oracleId: 'x', name: 'X', set: 's', printings: ['s'], collectorNumber: '1',
    manaCost: null, cmc: 0, colors: [], colorIdentity: [], typeLine: types.join(' '),
    types, subtypes: [], supertypes: [], oracleText,
    keywords: [], power: null, toughness: null, rarity: 'common', imageUrl: '',
    tags: [],
  };
}

describe('effect.sacrifice_creature', () => {
  it.each([
    ['sacrifice a creature'],
    ['sacrifice another creature'],
    ['sacrifice target creature'],
    ['sacrifice three creatures'],
    ['as an additional cost to cast this spell, sacrifice a creature'],
    ['sacrifice a permanent'],
    ['sacrifice a nonland permanent'],
  ])('matches: %s', (text) => {
    expect(rule.match!(text)).toBeTruthy();
  });

  it.each([
    ['sacrifice a noncreature permanent'],
    ['sacrifice an artifact'],
    ['sacrifice a land'],
    ['destroy target creature'],
    ['exile target creature'],
    // Regression: Faunsbane Troll — "sacrifice an aura attached to this
    // creature" sacrifices the Aura, not the creature. The creature noun
    // appears only as a modifier on the aura.
    ['{1}, sacrifice an aura attached to this creature: this creature fights target creature you don\'t control'],
    ['sacrifice an aura attached to a creature'],
  ])('does not match: %s', (text) => {
    expect(rule.match!(text)).toBe(false);
  });

  // Regression (Rotisserie Elemental): self-sacrifice via pronoun "it" on a
  // Creature card. Type-gated via matchCard so non-Creature contexts (Public
  // Thoroughfare's land self-sac, etc.) don't FP.
  it.each([
    'menace whenever __self__ deals combat damage to a player, put a skewer counter on __self__. then you may sacrifice it.',
    'whenever __self__ attacks, you may have it get +4/+0 until end of turn. if you do, sacrifice it at the beginning of the next end step.',
  ])('matchCard fires for self-sacrifice "sacrifice it" on Creature: %s', (text) => {
    expect(rule.matchCard!(card(['Creature'], text), text)).toBeTruthy();
  });

  it('matchCard does NOT fire for "sacrifice it" on a Land (Public Thoroughfare)', () => {
    const text = 'this land enters tapped. when this land enters, sacrifice it unless you tap an untapped artifact or land you control.';
    expect(rule.matchCard!(card(['Land'], text), text)).toBe(false);
  });
});
