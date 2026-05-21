// pipeline/rules/trigger.creature_leaves_graveyard.test.ts
import { describe, it, expect } from 'vitest';
import { rule } from './trigger.creature_leaves_graveyard';

describe('trigger.creature_leaves_graveyard', () => {
  it.each([
    ['whenever a card leaves a graveyard'],
    ['whenever one or more cards are exiled from a graveyard'],
  ])('matches: %s', (text) => {
    expect(rule.match(text)).toBeTruthy();
  });

  it.each([
    ['return target card from a graveyard'],
  ])('does not match: %s', (text) => {
    expect(rule.match(text)).toBe(false);
  });
});
