import { describe, it, expect } from 'vitest';
import { rule } from './effect.bounce_artifact';

describe('effect.bounce_artifact', () => {
  it.each([
    ['return target artifact to its owner\'s hand'],
    ['return target artifact or enchantment to its owner\'s hand'],
    ['exile target artifact, then return that artifact to the battlefield'],
    ['return target permanent to its owner\'s hand'],
    ['return target nonland permanent to its owner\'s hand'],
    ['return target noncreature permanent to its owner\'s hand'],
  ])('matches: %s', (text) => {
    expect(rule.match!(text)).toBeTruthy();
  });

  it.each([
    ['return target nonartifact permanent to its owner\'s hand'],
    ['return target creature to its owner\'s hand'],
    ['return target artifact card from your graveyard'],
    ['destroy target artifact'],
  ])('does not match: %s', (text) => {
    expect(rule.match!(text)).toBe(false);
  });
});
