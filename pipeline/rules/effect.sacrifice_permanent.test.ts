import { describe, it, expect } from 'vitest';
import { rule } from './effect.sacrifice_permanent';

describe('effect.sacrifice_permanent (parent, universal-only)', () => {
  it.each([
    ['sacrifice a permanent'],
    ['sacrifice another permanent'],
    ['sacrifice target permanent'],
    ['sacrifice three permanents'],
    ['sacrifice a nontoken permanent'],
  ])('matches: %s', (text) => {
    expect(rule.match!(text)).toBeTruthy();
  });

  it.each([
    ['sacrifice a nonland permanent'],
    ['sacrifice a noncreature permanent'],
    ['sacrifice a creature'],
    ['sacrifice an artifact'],
    ['sacrifice an enchantment'],
    ['sacrifice a land'],
    ['destroy target permanent'],
  ])('does not match: %s', (text) => {
    expect(rule.match!(text)).toBe(false);
  });
});
