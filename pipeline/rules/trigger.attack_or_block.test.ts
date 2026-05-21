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
  ])('does not match: %s', (text) => {
    expect(rule.match(text)).toBe(false);
  });
});
