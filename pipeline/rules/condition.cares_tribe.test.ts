import { describe, it, expect } from 'vitest';
import { rules, tagDefs } from './condition.cares_tribe';

describe('condition.cares_tribe parametric', () => {
  it('exports a rule per tribe', () => {
    expect(rules.length).toBe(11);
    const ids = new Set(rules.map((r) => r.id));
    expect(ids.has('condition.cares_tribe.human')).toBe(true);
    expect(ids.has('condition.cares_tribe.merfolk')).toBe(true);
    expect(ids.has('condition.cares_tribe.elemental')).toBe(true);
  });

  it('exports a tagDef per tribe with theme category', () => {
    expect(tagDefs.length).toBe(11);
    for (const def of tagDefs) {
      expect(def.axis).toBe('condition');
      expect(def.category).toBe('theme');
      expect(def.pairsWith).toEqual(['effect.create_creature_token']);
    }
  });

  it('matches plural and singular forms', () => {
    const humanRule = rules.find((r) => r.id === 'condition.cares_tribe.human')!;
    expect(humanRule.match('humans you control gain lifelink')).toBeTruthy();
    expect(humanRule.match('this human gains +1/+1')).toBeTruthy();
    expect(humanRule.match('whenever an elf enters')).toBe(false);
  });

  it('matches on the tribe word with word boundaries', () => {
    const elfRule = rules.find((r) => r.id === 'condition.cares_tribe.elf')!;
    expect(elfRule.match('elf creatures you control')).toBeTruthy();
    expect(elfRule.match('elves you control')).toBeTruthy();
    expect(elfRule.match('elfin gnome enters')).toBe(false); // word boundary
  });

  it('elemental tribe matches Sunderflock-style payoffs', () => {
    const ele = rules.find((r) => r.id === 'condition.cares_tribe.elemental')!;
    expect(ele.match('this spell costs {x} less to cast, where x is the greatest mana value among elementals you control')).toBeTruthy();
    expect(ele.match('if a triggered ability of another elemental you control triggers')).toBeTruthy();
    expect(ele.match('spend this mana only to cast elemental spells')).toBeTruthy();
    // word boundary — "elementally" or "complemental" would be false positives
    expect(ele.match('this creature gains menace')).toBe(false);
  });
});
