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

  // v0.13.1 broadening: creature-token sacrifice by token-creature-subtype.
  // When the SAME card creates a creature token of type X earlier in its text
  // and later says "sacrifice (...) X(s)", treat that as a creature sacrifice.
  // The Apprentice's Folly is the canonical case: creates a Reflection token in
  // I/II, then "Sacrifice all Reflections you control" in III.
  describe('token-subtype sacrifice (v0.13.1)', () => {
    it.each([
      // Apprentice's Folly: subtype declared via "is a X in addition to"
      [
        'choose target nontoken creature you control. create a token that\'s a copy of it, except it isn\'t legendary, is a reflection in addition to its other types, and has haste. sacrifice all reflections you control.',
      ],
      // Spirit token + sac
      [
        'create a 1/1 white spirit creature token. sacrifice a spirit: draw a card.',
      ],
      // Saproling token + sac
      [
        'create three 1/1 green saproling creature tokens. {2}, sacrifice a saproling: add one mana of any color.',
      ],
    ])('matches token-subtype sac: %s', (text) => {
      expect(rule.match!(text)).toBeTruthy();
    });

    it.each([
      // Mentions sacrifice of a tribal noun WITHOUT having created such a token.
      // Plague-Engineer-style hate-bear (or any creature-type reference without
      // token creation) should NOT fire this broadening.
      ['sacrifice a goblin: this creature deals 1 damage to any target.'],
      // Sacrifices the named subtype but no creation clause anywhere.
      ['at the beginning of your end step, sacrifice a reflection.'],
    ])('does NOT match without same-card token creation: %s', (text) => {
      expect(rule.match!(text)).toBe(false);
    });
  });
});
