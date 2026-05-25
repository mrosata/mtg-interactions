// pipeline/rules/effect.has_evasion_intrinsic.test.ts
import { describe, it, expect } from 'vitest';
import { rule } from './effect.has_evasion_intrinsic';
import type { Card } from '../../shared/types';

function card(keywords: string[], oracleText = ''): Card {
  return {
    oracleId: 'x', name: 'X', set: 's', printings: ['s'], collectorNumber: '1',
    manaCost: null, cmc: 0, colors: [], colorIdentity: [], typeLine: 'Creature',
    types: ['Creature'], subtypes: [], supertypes: [], oracleText,
    keywords, power: null, toughness: null, rarity: 'common', imageUrl: '',
    tags: [],
  };
}

describe('effect.has_evasion_intrinsic', () => {
  it.each([
    [['Flying'], 'Flying'],
    [['Menace'], 'Menace'],
    [['Intimidate'], 'Intimidate'],
    [['Flying', 'Vigilance'], 'Flying, vigilance'],
    [['Trample', 'Menace'], 'Trample, menace'],
    // Regression (Sleep-Cursed Faerie): "Flying, ward {2}" is a comma-joined
    // keyword block. The {N} mana token after Ward must not cause the line to
    // be skipped as "prose-marked."
    [['Flying', 'Ward'], 'Flying, ward {2}'],
  ])('matches when keyword block contains an evasion keyword: %j', (kw, oracle) => {
    expect(rule.matchCard!(card(kw, oracle))).toBeTruthy();
  });

  it.each([
    [[], ''],
    [['Vigilance'], 'Vigilance'],
    [['Trample'], 'Trample'],
    [['Deathtouch', 'Lifelink'], 'Deathtouch, lifelink'],
    [['Reach'], 'Reach'], // reach is not evasion
  ])('does not match when keyword block lacks evasion: %j', (kw, oracle) => {
    expect(rule.matchCard!(card(kw, oracle))).toBe(false);
  });

  it('does not fire from oracle text alone (e.g. "have flying" on a non-flyer)', () => {
    // Card grants flying to others but is not itself a flyer
    const c = card([], 'Other creatures you control have flying.');
    expect(rule.matchCard!(c)).toBe(false);
  });

  it('does not fire on a conditional self-grant (Goddric pattern)', () => {
    // Scryfall lists "Flying" in keywords because it appears in oracle text,
    // but flying is only granted while Celebration is active — not intrinsic.
    const c = card(
      ['Flying', 'Celebration', 'Haste'],
      'Haste\nCelebration — As long as two or more nonland permanents entered the battlefield under your control this turn, Goddric is a Dragon with base power and toughness 4/4, flying, and "{R}: Dragons you control get +1/+0 until end of turn."',
    );
    expect(rule.matchCard!(c)).toBe(false);
  });

  it('does fire when the keyword IS on the printed keyword line, even if also in prose', () => {
    const c = card(
      ['Flying'],
      'Flying\nWhen this creature attacks, target creature gains flying until end of turn.',
    );
    expect(rule.matchCard!(c)).toBeTruthy();
  });

  it('returns the matched keyword as evidence', () => {
    const result = rule.matchCard!(card(['Menace'], 'Menace'));
    expect(result).toEqual({ evidence: 'Menace' });
  });
});
