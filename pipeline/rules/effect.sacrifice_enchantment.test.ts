import { describe, it, expect } from 'vitest';
import { rule } from './effect.sacrifice_enchantment';

describe('effect.sacrifice_enchantment', () => {
  it.each([
    ['sacrifice an enchantment'],
    ['sacrifice another enchantment'],
    ['sacrifice target enchantment'],
    ['sacrifice a permanent'],
    ['sacrifice a nonland permanent'],
    ['sacrifice a noncreature permanent'],
    // Regression: Bargain phrasing — Devouring Sugarmaw / multiple Bargain cards.
    // Multi-type sac lists where "enchantment" appears mid-list with commas.
    ['sacrifice an artifact, enchantment, or token'],
    ['sacrifice a creature, an enchantment, or a land'],
    ['you may sacrifice an artifact, enchantment, or token as you cast this spell'],
  ])('matches: %s', (text) => {
    expect(rule.match!(text)).toBeTruthy();
  });

  it.each([
    ['sacrifice a nonenchantment permanent'],
    ['sacrifice a creature'],
    ['sacrifice a land'],
    ['destroy target enchantment'],
  ])('does not match: %s', (text) => {
    expect(rule.match!(text)).toBe(false);
  });
});
