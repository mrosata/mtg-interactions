// pipeline/rules/effect.has_activated_ability.test.ts
import { describe, it, expect } from 'vitest';
import { rule } from './effect.has_activated_ability';
import type { Card } from '../../shared/types';

function card(overrides: Partial<Card>): Card {
  return {
    oracleId: 'x', name: 'X', set: 's', printings: ['s'], collectorNumber: '1',
    manaCost: null, cmc: 0, colors: [], colorIdentity: [],
    typeLine: 'Creature', types: ['Creature'], subtypes: [], supertypes: [],
    oracleText: '', keywords: [], power: null, toughness: null,
    rarity: 'common', imageUrl: '', tags: [],
    ...overrides,
  };
}

describe('effect.has_activated_ability', () => {
  it.each([
    // Llanowar Elves: classic tap-for-mana
    ['{T}: Add {G}.'],
    // Agatha of the Vile Cauldron: mana-only activated anthem
    ["Activated abilities of creatures you control cost {X} less to activate, where X is Agatha's power. {4}{R}{G}: Other creatures you control get +1/+1 and gain trample and haste until end of turn."],
    // Stoneforge Mystic: multi-component cost (mana + tap + sacrifice)
    ['When this creature enters, you may search your library for an Equipment card. {1}, {T}, Sacrifice this creature: Search your library for an Equipment card with mana value 4 or less, put it onto the battlefield, then shuffle.'],
    // Mana dork with non-tap cost
    ['{2}{G}: Add {G}{G}.'],
    // Variable mana cost
    ['{X}, {T}: __SELF__ deals X damage to any target.'],
    // Tap-only with split mana payload
    ['{T}: Add {W} or {B}.'],
  ])('matches creatures with an activated ability: %s', (oracleText) => {
    expect(rule.matchCard!(card({ oracleText }))).toBeTruthy();
  });

  it.each([
    // Vanilla creature
    [''],
    // Triggered-only (ETB)
    ['When this creature enters, draw a card.'],
    // Triggered-only (attack)
    ['Whenever this creature attacks, it gets +1/+1 until end of turn.'],
    // Static-only (Goreclaw-style cost reducer with no activated ability)
    ['Trample. Each creature spell you cast with power 4 or greater costs {2} less to cast.'],
    // Anthem static (no activation)
    ['Other creatures you control get +1/+1.'],
    // Mention of {T} as a flavor-style trigger (not an activation cost)
    ['Whenever this creature becomes tapped, draw a card.'],
  ])('does not match creatures without an activated ability: %s', (oracleText) => {
    expect(rule.matchCard!(card({ oracleText }))).toBe(false);
  });

  it('does not match non-creatures even if they have activated abilities', () => {
    // Glaring Spotlight-style artifact with an activated ability
    const c = card({
      types: ['Artifact'],
      typeLine: 'Artifact',
      oracleText: '{2}, Sacrifice this artifact: Creatures you control gain hexproof until end of turn.',
    });
    expect(rule.matchCard!(c)).toBe(false);
  });

  it('matches artifact creatures (multi-type) with activated abilities', () => {
    const c = card({
      types: ['Artifact', 'Creature'],
      typeLine: 'Artifact Creature — Construct',
      oracleText: '{2}, {T}: Draw a card.',
    });
    expect(rule.matchCard!(c)).toBeTruthy();
  });

  it('returns the matched activation cost as evidence', () => {
    const result = rule.matchCard!(card({ oracleText: '{T}: Add {G}.' }));
    expect(result).toMatchObject({ evidence: expect.stringContaining(':') });
  });
});
