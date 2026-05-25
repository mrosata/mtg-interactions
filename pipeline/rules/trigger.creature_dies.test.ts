// pipeline/rules/trigger.creature_dies.test.ts
import { describe, it, expect } from 'vitest';
import { rule } from './trigger.creature_dies';

describe('trigger.creature_dies', () => {
  it.each([
    ['whenever a creature dies'],
    ['whenever another creature you control dies'],
    // Regression: Fell Horseman — self-dies form. "When this creature dies"
    // and "when __self__ dies" are dying-ability triggers that should
    // participate in the death-trigger axis.
    ['when this creature dies, put it on the bottom of its owner\'s library'],
    ['when __self__ dies, return it to your hand'],
    ['whenever this creature dies'],
  ])('matches: %s', (text) => {
    expect(rule.match(text)).toBeTruthy();
  });

  it.each([
    ['destroy target creature'],
    ['exile target creature'],
    // Stays unmatched: not a "dies" trigger.
    ['when this creature enters, scry 2'],
  ])('does not match: %s', (text) => {
    expect(rule.match(text)).toBe(false);
  });
});
