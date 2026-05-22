import { describe, it, expect } from 'vitest';
import { rule } from './effect.exile_planeswalker';

describe('effect.exile_planeswalker', () => {
  it.each([
    ['exile target planeswalker'],
    ['exile target creature or planeswalker'],
    ['exile target permanent'],
    ['exile target nonland permanent'],
    ['exile target noncreature permanent'],
  ])('matches: %s', (text) => {
    expect(rule.match!(text)).toBeTruthy();
  });

  it.each([
    ['exile target nonplaneswalker permanent'],
    ['exile target creature'],
    ['exile target planeswalker card from a graveyard'],
    ['destroy target planeswalker'],
  ])('does not match: %s', (text) => {
    expect(rule.match!(text)).toBe(false);
  });
});
