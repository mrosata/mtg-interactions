import { describe, it, expect } from 'vitest';
import { rules } from './condition.cares_subtype';

function ruleFor(id: string) {
  const r = rules.find((r) => r.id === id);
  if (!r) throw new Error(`rule ${id} not found`);
  return r;
}

describe('condition.cares_subtype', () => {
  it('shrine matches "whenever a shrine you control enters"', () => {
    const r = ruleFor('condition.cares_subtype.shrine');
    expect(r.match('whenever a shrine you control enters the battlefield')).toBeTruthy();
  });

  it('shrine matches plural "shrines"', () => {
    const r = ruleFor('condition.cares_subtype.shrine');
    expect(r.match('you gain 1 life for each shrine you control')).toBeTruthy();
  });

  it('saga matches "cast a saga spell"', () => {
    const r = ruleFor('condition.cares_subtype.saga');
    expect(r.match('whenever you cast a saga spell, draw a card')).toBeTruthy();
  });

  it('dragon matches plural', () => {
    const r = ruleFor('condition.cares_subtype.dragon');
    expect(r.match('dragons you control get +1/+1')).toBeTruthy();
  });

  it('shrine does not match unrelated text', () => {
    const r = ruleFor('condition.cares_subtype.shrine');
    expect(r.match('draw a card')).toBe(false);
    expect(r.match('put a +1/+1 counter on target creature')).toBe(false);
  });

  it('does not cross-match — saga rule on shrine text', () => {
    const r = ruleFor('condition.cares_subtype.saga');
    expect(r.match('whenever a shrine you control enters')).toBe(false);
  });

  it('exposes one rule per theme subtype', () => {
    expect(rules.length).toBeGreaterThan(5);
    for (const r of rules) {
      expect(r.id).toMatch(/^condition\.cares_subtype\./);
      expect(r.axis).toBe('condition');
    }
  });
});
