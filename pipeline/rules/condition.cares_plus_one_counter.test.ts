import { describe, it, expect } from 'vitest';
import { rule } from './condition.cares_plus_one_counter';

describe('condition.cares_plus_one_counter', () => {
  it.each([
    ['if it has a +1/+1 counter on it'],
    ['if __self__ has a +1/+1 counter on it'],
    ['if that creature has a +1/+1 counter on it'],
    ['as long as __self__ has a +1/+1 counter on it'],
    ['whenever a creature you control with a +1/+1 counter on it attacks'],
    ['creatures you control with a +1/+1 counter on them get +1/+1'],
    ['a creature you control with a +1/+1 counter on it'],
    ['for each +1/+1 counter on __self__'],
    ['if a creature with a +1/+1 counter on it died this turn'],
    ['target creature with a +1/+1 counter on it'],
  ])('matches: %s', (text) => {
    expect(rule.match(text)).toBeTruthy();
  });

  it.each([
    ['put a +1/+1 counter on target creature'],
    ['put two +1/+1 counters on each creature you control'],
    ['__self__ deals 2 damage to any target'],
    ['draw a card'],
    ['for each other creature you control'],
  ])('does not match: %s', (text) => {
    expect(rule.match(text)).toBe(false);
  });
});
