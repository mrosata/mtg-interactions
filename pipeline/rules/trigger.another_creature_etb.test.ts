// pipeline/rules/trigger.another_creature_etb.test.ts
import { describe, it, expect } from 'vitest';
import { rule } from './trigger.another_creature_etb';

describe('trigger.another_creature_etb', () => {
  it.each([
    ['whenever a creature enters, draw a card'],
    ['whenever another creature you control enters'],
    ['whenever a creature you control enters the battlefield, gain 1 life'],
    // Regression: Extraordinary Journey — plural "one or more (nontoken)?
    // creatures enter" form. The trigger fires when ANY creature ETBs; the
    // plural quantifier is a "this ability triggers only once each turn"
    // dedupe, not a semantic change.
    ['whenever one or more nontoken creatures enter, you draw a card'],
    ['whenever one or more creatures you control enter the battlefield'],
  ])('matches: %s', (text) => {
    expect(rule.match(text)).toBeTruthy();
  });

  it.each([
    ['when __self__ enters, scry 2'],
    ['draw a card'],
    ['__self__ enters with a +1/+1 counter'],
  ])('does not match: %s', (text) => {
    expect(rule.match(text)).toBe(false);
  });
});
