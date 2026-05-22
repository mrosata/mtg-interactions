import { describe, it, expect } from 'vitest';
import { rule } from './effect.exile_enchantment';

describe('effect.exile_enchantment', () => {
  it.each([
    ['exile target enchantment'],
    ['exile all enchantments'],
    ['exile target artifact or enchantment'],
    ['exile target permanent'],
    ['exile target nonland permanent'],
    ['exile target noncreature permanent'],
  ])('matches: %s', (text) => {
    expect(rule.match!(text)).toBeTruthy();
  });

  it.each([
    ['exile target nonenchantment permanent'],
    ['exile target creature'],
    ['exile target enchantment card from a graveyard'],
    ['destroy target enchantment'],
  ])('does not match: %s', (text) => {
    expect(rule.match!(text)).toBe(false);
  });
});
