import { describe, it, expect } from 'vitest';
import { rule } from './condition.cares_evasion';

describe('condition.cares_evasion', () => {
  it.each([
    ['creatures with flying you control get +1/+1'],
    ['creature with flying'],
    ['flying creatures you control get +1/+0'],
    ['creatures you control with menace'],
    ['target creature with intimidate'],
    ['whenever a creature with flying attacks, draw a card'],
  ])('matches: %s', (text) => {
    expect(rule.match(text)).toBeTruthy();
  });

  it.each([
    ['flying'],                                            // self-keyword only — that's effect.has_evasion
    ['this creature gains flying until end of turn'],      // grants flying, not a payoff pattern
    ['target creature gains menace'],                      // grants, not cares
    ['draw a card'],
    ['trample'],
    ['creatures with trample'],                            // wrong keyword
  ])('does not match: %s', (text) => {
    expect(rule.match(text)).toBe(false);
  });
});
