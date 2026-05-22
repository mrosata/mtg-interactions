import { describe, it, expect } from 'vitest';
import { rule } from './effect.destroy_creature';

describe('effect.destroy_creature', () => {
  it.each([
    ['destroy target creature'],
    ['destroy target creature with mana value 2 or less'],
    ['destroy target nonartifact creature'],
    ['destroy up to two target creatures'],
    ['destroy target attacking or blocking creature'],
    ['destroy another target creature'],
  ])('matches: %s', (text) => {
    expect(rule.match(text)).toBeTruthy();
  });

  it.each([
    ['exile target creature'],
    ['destroy target artifact'],
    ['destroy target enchantment'],
    ['return target creature to its owners hand'],
    ['target creature gets -3/-3 until end of turn'],
    ['counter target creature spell'],
  ])('does not match: %s', (text) => {
    expect(rule.match(text)).toBe(false);
  });
});
