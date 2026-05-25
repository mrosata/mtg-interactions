import { describe, it, expect } from 'vitest';
import { rules, tagDefs } from './effect.grants_keyword';

function ruleFor(id: string) {
  const r = rules.find((r) => r.id === id);
  if (!r) throw new Error(`rule ${id} not found`);
  return r;
}

describe('effect.grants_keyword parametric', () => {
  it('exports one rule + tagDef per grantable keyword', () => {
    expect(rules.length).toBe(11);
    expect(tagDefs.length).toBe(11);
    const ids = new Set(rules.map((r) => r.id));
    expect(ids.has('effect.grants_haste')).toBe(true);
    expect(ids.has('effect.grants_trample')).toBe(true);
    expect(ids.has('effect.grants_first_strike')).toBe(true);
    expect(ids.has('effect.grants_double_strike')).toBe(true);
  });

  it('all tagDefs are effect-axis', () => {
    for (const def of tagDefs) {
      expect(def.axis).toBe('effect');
    }
  });

  describe('grants_haste', () => {
    const r = ruleFor('effect.grants_haste');

    it.each([
      // Temporary grant — Become Brutes
      ['one or two target creatures each gain haste until end of turn'],
      // Anthem — "creatures you control have haste"
      ['creatures you control have haste'],
      // Aura grant — "Enchanted creature has haste"
      ['enchanted creature has haste'],
      // Equipment grant
      ['equipped creature has haste'],
      // Other-creatures anthem
      ['other creatures you control have haste'],
    ])('matches: %s', (text) => {
      expect(r.match(text)).toBeTruthy();
    });

    it.each([
      // Bare "haste" alone is intrinsic (effect.has_haste, not grants_haste)
      ['haste'],
      ['flying, haste'],
      // Trigger / condition — different axes
      ['whenever you cast a haste creature'],
      ['draw a card'],
    ])('does not match: %s', (text) => {
      expect(r.match(text)).toBe(false);
    });
  });

  describe('grants_trample', () => {
    const r = ruleFor('effect.grants_trample');

    it.each([
      // Charging Hooligan — conditional self-grant via "gains"
      ['if a rat is attacking, this creature gains trample until end of turn'],
      ['target creature gains trample until end of turn'],
      ['other creatures you control have trample'],
      ['enchanted creature gets +1/+1 and has trample'],
    ])('matches: %s', (text) => {
      expect(r.match(text)).toBeTruthy();
    });

    it.each([
      // Intrinsic-only
      ['trample'],
      ['flying, trample'],
      ['draw a card'],
    ])('does not match: %s', (text) => {
      expect(r.match(text)).toBe(false);
    });
  });

  describe('grants_first_strike — multi-word spelling', () => {
    const r = ruleFor('effect.grants_first_strike');

    it.each([
      ['target creature gains first strike until end of turn'],
      ['equipped creature has first strike'],
      ['creatures you control have first strike'],
    ])('matches: %s', (text) => {
      expect(r.match(text)).toBeTruthy();
    });

    it.each([
      ['first strike'], // intrinsic
      ['double strike'], // different keyword
      ['gains double strike'], // sanity: shouldn't false-positive
    ])('does not match: %s', (text) => {
      expect(r.match(text)).toBe(false);
    });
  });
});
