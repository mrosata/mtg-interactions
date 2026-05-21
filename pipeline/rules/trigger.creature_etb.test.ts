// pipeline/rules/trigger.creature_etb.test.ts
import { describe, it, expect } from 'vitest';
import { rule } from './trigger.creature_etb';

describe('trigger.creature_etb', () => {
  it.each([
    ['whenever a creature enters'],
    ['whenever another creature you control enters'],
  ])('matches: %s', (text) => {
    expect(rule.match(text)).toBeTruthy();
  });

  it.each([
    ['when __self__ enters'],
    ['create a 1/1 token'],
  ])('does not match: %s', (text) => {
    expect(rule.match(text)).toBe(false);
  });
});
