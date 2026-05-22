import { describe, it, expect } from 'vitest';
import { rule } from './effect.bounce_enchantment';

describe('effect.bounce_enchantment', () => {
  it.each([
    ['return target enchantment to its owner\'s hand'],
    ['return target artifact or enchantment to its owner\'s hand'],
    ['exile target enchantment, then return that enchantment to the battlefield'],
    ['return target permanent to its owner\'s hand'],
    ['return target nonland permanent to its owner\'s hand'],
    ['return target noncreature permanent to its owner\'s hand'],
  ])('matches: %s', (text) => {
    expect(rule.match!(text)).toBeTruthy();
  });

  it.each([
    ['return target nonenchantment permanent to its owner\'s hand'],
    ['return target creature to its owner\'s hand'],
    ['return target enchantment card from your graveyard'],
    ['destroy target enchantment'],
  ])('does not match: %s', (text) => {
    expect(rule.match!(text)).toBe(false);
  });
});
