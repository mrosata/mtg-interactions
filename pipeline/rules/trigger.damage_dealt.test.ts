// pipeline/rules/trigger.damage_dealt.test.ts
import { describe, it, expect } from 'vitest';
import { rule } from './trigger.damage_dealt';

describe('trigger.damage_dealt', () => {
  it.each([
    ['whenever __self__ deals damage to a player'],
    ['whenever a creature deals combat damage'],
  ])('matches: %s', (text) => {
    expect(rule.match(text)).toBeTruthy();
  });

  it.each([
    ['__self__ deals 2 damage to any target'],
  ])('does not match: %s', (text) => {
    expect(rule.match(text)).toBe(false);
  });
});
