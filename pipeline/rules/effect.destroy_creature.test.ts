import { describe, it, expect } from 'vitest';
import { rule } from './effect.destroy_creature';

describe('effect.destroy_creature', () => {
  it.each([
    // Own-type cases
    ['destroy target creature'],
    ['destroy target tapped creature'],
    ['destroy all creatures'],
    ['destroy each creature with flying'],
    ['destroy up to two target creatures'],
    // Type-inclusive broad cases (creature is included)
    ['destroy target permanent'],
    ['destroy all permanents'],
    ['destroy target nonland permanent'],
    ['destroy each nontoken permanent'],
  ])('matches: %s', (text) => {
    expect(rule.match!(text)).toBeTruthy();
  });

  it.each([
    // noncreature explicitly excludes creature
    ['destroy target noncreature permanent'],
    ['destroy each noncreature, nontoken permanent'],
    // Wrong verb
    ['exile target creature'],
    ['return target creature to its owner\'s hand'],
    // No verb / unrelated
    ['target creature gets -3/-3 until end of turn'],
    ['draw a card'],
  ])('does not match: %s', (text) => {
    expect(rule.match!(text)).toBe(false);
  });
});
