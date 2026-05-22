// pipeline/rules/effect.has_evasion_intrinsic.test.ts
import { describe, it, expect } from 'vitest';
import { rule } from './effect.has_evasion_intrinsic';
import type { Card } from '../../shared/types';

function card(keywords: string[]): Card {
  return {
    oracleId: 'x', name: 'X', set: 's', printings: ['s'], collectorNumber: '1',
    manaCost: null, cmc: 0, colors: [], colorIdentity: [], typeLine: 'Creature',
    types: ['Creature'], subtypes: [], supertypes: [], oracleText: '',
    keywords, power: null, toughness: null, rarity: 'common', imageUrl: '',
    tags: [],
  };
}

describe('effect.has_evasion_intrinsic', () => {
  it.each([
    [['Flying']],
    [['Menace']],
    [['Intimidate']],
    [['Flying', 'Vigilance']],
    [['Trample', 'Menace']],
  ])('matches when keywords include an evasion keyword: %j', (kw) => {
    expect(rule.matchCard!(card(kw))).toBeTruthy();
  });

  it.each([
    [[]],
    [['Vigilance']],
    [['Trample']],
    [['Deathtouch', 'Lifelink']],
    [['Reach']], // reach is not evasion
  ])('does not match when keywords lack evasion: %j', (kw) => {
    expect(rule.matchCard!(card(kw))).toBe(false);
  });

  it('does not fire from oracle text alone (e.g. "have flying" on a non-flyer)', () => {
    // Card grants flying to others but is not itself a flyer
    const c = card([]);
    c.oracleText = 'Other creatures you control have flying.';
    expect(rule.matchCard!(c)).toBe(false);
  });

  it('returns the matched keyword as evidence', () => {
    const result = rule.matchCard!(card(['Menace']));
    expect(result).toEqual({ evidence: 'Menace' });
  });
});
