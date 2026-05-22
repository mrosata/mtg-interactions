import { describe, it, expect } from 'vitest';
import { rule } from './effect.add_mana';

describe('effect.add_mana', () => {
  it.each([
    ['add {g}'],
    ['{t}: add {c}'],
    ['add one mana of any color'],
    ['add three mana in any combination of colors'],
    ['when this enters, add {2}'],
    ['add {w}{u}'],
    ['add {r}{r}'],
    ['add two mana of any one color'],
  ])('matches: %s', (text) => {
    expect(rule.match(text)).toBeTruthy();
  });

  it.each([
    ['spend this mana only to cast creature spells'],   // restriction clause
    ['this spell costs {1} less to cast'],              // cost reduction
    ['draw a card'],                                    // unrelated
    ['you may pay {2} rather than pay this spell\'s mana cost'], // alt cost
    ['target creature gets +1/+1'],                     // unrelated buff
    ['mana cost has no effect on this'],                // mentions mana, no add
  ])('does not match: %s', (text) => {
    expect(rule.match(text)).toBe(false);
  });
});
