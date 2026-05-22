import { describe, it, expect } from 'vitest';
import { rule } from './effect.bounce_planeswalker';

describe('effect.bounce_planeswalker', () => {
  it.each([
    ['return target planeswalker to its owner\'s hand'],
    ['return target creature or planeswalker to its owner\'s hand'],
    ['exile target planeswalker, then return that planeswalker to the battlefield'],
    ['return target permanent to its owner\'s hand'],
    ['return target nonland permanent to its owner\'s hand'],
    ['return target noncreature permanent to its owner\'s hand'],
  ])('matches: %s', (text) => {
    expect(rule.match!(text)).toBeTruthy();
  });

  it.each([
    ['return target nonplaneswalker permanent to its owner\'s hand'],
    ['return target creature to its owner\'s hand'],
    ['destroy target planeswalker'],
  ])('does not match: %s', (text) => {
    expect(rule.match!(text)).toBe(false);
  });
});
