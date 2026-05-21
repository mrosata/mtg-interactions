import { describe, it, expect } from 'vitest';
import { rule } from './effect.life_changed';

describe('effect.life_changed', () => {
  it.each([
    ['you gain 3 life'],
    ['target opponent loses 2 life'],
    ['target player loses 4 life'],
    ['you lose 1 life'],
    ['you gain 1 life'],
  ])('matches: %s', (text) => {
    expect(rule.match(text)).toBeTruthy();
  });
  it.each([
    ['whenever you gain life'],
    ['if you would gain life'],
    ['each time a player gains life'],
  ])('does not match: %s', (text) => {
    expect(rule.match(text)).toBe(false);
  });
});
