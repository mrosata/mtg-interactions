// pipeline/rules/trigger.self_etb.test.ts
import { describe, it, expect } from 'vitest';
import { rule } from './trigger.self_etb';

describe('trigger.self_etb', () => {
  it.each([
    ['when __self__ enters, draw a card'],
    ['when __self__ enters the battlefield, scry 2'],
    ['__self__ enters with a +1/+1 counter on it. when __self__ enters, gain 2 life'],
  ])('matches: %s', (text) => {
    expect(rule.match(text)).toBeTruthy();
  });

  it.each([
    ['whenever a creature enters, draw a card'],
    ['whenever another creature enters the battlefield'],
    ['__self__ enters with a +1/+1 counter on it'],
    ['draw a card'],
  ])('does not match: %s', (text) => {
    expect(rule.match(text)).toBe(false);
  });
});
