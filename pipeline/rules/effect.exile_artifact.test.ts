import { describe, it, expect } from 'vitest';
import { rule } from './effect.exile_artifact';

describe('effect.exile_artifact', () => {
  it.each([
    ['exile target artifact'],
    ['exile all artifacts'],
    ['exile target artifact or enchantment'],
    ['exile target permanent'],
    ['exile target nonland permanent'],
    ['exile target noncreature permanent'],
  ])('matches: %s', (text) => {
    expect(rule.match!(text)).toBeTruthy();
  });

  it.each([
    ['exile target nonartifact permanent'],
    ['exile target creature'],
    ['exile target artifact card from a graveyard'],
    ['destroy target artifact'],
  ])('does not match: %s', (text) => {
    expect(rule.match!(text)).toBe(false);
  });
});
