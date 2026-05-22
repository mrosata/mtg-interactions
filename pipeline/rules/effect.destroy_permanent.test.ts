import { describe, it, expect } from 'vitest';
import { rule } from './effect.destroy_permanent';

describe('effect.destroy_permanent', () => {
  it.each([
    ['destroy target artifact'],
    ['destroy target enchantment or artifact'],
    ['destroy target nonland permanent'],
    ['destroy target planeswalker'],
    ['destroy up to one target artifact and up to one target enchantment'],
    ['destroy target nonbasic land'],
    ['destroy target nontoken permanent'],
  ])('matches: %s', (text) => {
    expect(rule.match(text)).toBeTruthy();
  });

  it.each([
    ['destroy target creature'],
    ['exile target artifact'],
    ['return target permanent to its owners hand'],
    ['target creature gets -3/-3 until end of turn'],
    ['counter target spell'],
    ['draw a card'],
  ])('does not match: %s', (text) => {
    expect(rule.match(text)).toBe(false);
  });
});
