import { describe, it, expect } from 'vitest';
import { rule } from './effect.deals_damage';

describe('effect.deals_damage', () => {
  it.each([
    ['__self__ deals 2 damage to any target'],
    ['__self__ deals 3 damage to target creature or player'],
    ['__self__ deals 1 damage to each opponent'],
  ])('matches: %s', (text) => {
    expect(rule.match(text)).toBeTruthy();
  });
  it.each([
    ['whenever __self__ deals damage'],
    ['whenever __self__ deals combat damage to a player'],
    ['if __self__ would deal damage'],
  ])('does not match: %s', (text) => {
    expect(rule.match(text)).toBe(false);
  });
});
