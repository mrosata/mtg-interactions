import { describe, it, expect } from 'vitest';
import { rule } from './effect.sacrifice_planeswalker';

describe('effect.sacrifice_planeswalker', () => {
  it.each([
    ['sacrifice a planeswalker'],
    ['sacrifice another planeswalker'],
    ['sacrifice target planeswalker'],
    ['sacrifice a permanent'],
    ['sacrifice a nonland permanent'],
    ['sacrifice a noncreature permanent'],
  ])('matches: %s', (text) => {
    expect(rule.match!(text)).toBeTruthy();
  });

  it.each([
    ['sacrifice a nonplaneswalker permanent'],
    ['sacrifice a creature'],
    ['destroy target planeswalker'],
  ])('does not match: %s', (text) => {
    expect(rule.match!(text)).toBe(false);
  });
});
