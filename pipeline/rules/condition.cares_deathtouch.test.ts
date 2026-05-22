import { describe, it, expect } from 'vitest';
import { rule } from './condition.cares_deathtouch';

describe('condition.cares_deathtouch', () => {
  it.each([
    ['creatures with deathtouch you control get +1/+1'],
    ['creature with deathtouch'],
    ['creatures you control with deathtouch have menace'],
    ['target creature with deathtouch'],
    ['whenever a creature with deathtouch deals combat damage, draw a card'],
    ['with deathtouch'],
  ])('matches: %s', (text) => {
    expect(rule.match(text)).toBeTruthy();
  });

  it.each([
    ['deathtouch'],                                          // self-keyword only — that's effect.has_deathtouch
    ['target creature gains deathtouch until end of turn'],  // grants, not cares
    ['draw a card'],
    ['flying'],
    ['creatures with flying'],                               // wrong keyword
  ])('does not match: %s', (text) => {
    expect(rule.match(text)).toBe(false);
  });
});
