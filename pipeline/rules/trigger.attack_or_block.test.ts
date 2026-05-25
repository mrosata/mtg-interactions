// pipeline/rules/trigger.attack_or_block.test.ts
import { describe, it, expect } from 'vitest';
import { rule } from './trigger.attack_or_block';

describe('trigger.attack_or_block', () => {
  it.each([
    ['whenever __self__ attacks'],
    ['whenever a creature you control blocks'],
  ])('matches: %s', (text) => {
    expect(rule.match(text)).toBeTruthy();
  });

  it.each([
    ['all creatures attack if able'],
    // Regression: Experimental Confectioner — "can't block" inside a token's
    // quoted oracle text must not register as an attack/block trigger.
    ['whenever you sacrifice a food, create a 1/1 black rat creature token with "this token can\'t block."'],
    ['this creature can\'t attack or block'],
    ['creatures you control can\'t be blocked'],
  ])('does not match: %s', (text) => {
    expect(rule.match(text)).toBe(false);
  });
});
