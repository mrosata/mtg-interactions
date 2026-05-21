import { describe, it, expect } from 'vitest';
import { rule } from './effect.sacrifice_permanent';

describe('effect.sacrifice_permanent', () => {
  it.each([
    ['sacrifice a creature'],
    ['sacrifice target artifact'],
    ['sacrifice an enchantment'],
    ['sacrifice a permanent'],
    ['sacrifice a land'],
    ['sacrifice a planeswalker'],
  ])('matches: %s', (text) => {
    expect(rule.match(text)).toBeTruthy();
  });
  it.each([
    ['destroy target creature'],
    ['exile target artifact'],
  ])('does not match: %s', (text) => {
    expect(rule.match(text)).toBe(false);
  });
});
