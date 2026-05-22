// pipeline/rules/trigger.another_creature_etb.test.ts
import { describe, it, expect } from 'vitest';
import { rule } from './trigger.another_creature_etb';

describe('trigger.another_creature_etb', () => {
  it.each([
    ['whenever a creature enters, draw a card'],
    ['whenever another creature you control enters'],
    ['whenever a creature you control enters the battlefield, gain 1 life'],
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
