// pipeline/rules/trigger.creature_dies.test.ts
import { describe, it, expect } from 'vitest';
import { rule } from './trigger.creature_dies';

describe('trigger.creature_dies', () => {
  it.each([
    ['whenever a creature dies'],
    ['whenever another creature you control dies'],
  ])('matches: %s', (text) => {
    expect(rule.match(text)).toBeTruthy();
  });

  it.each([
    ['destroy target creature'],
    ['exile target creature'],
  ])('does not match: %s', (text) => {
    expect(rule.match(text)).toBe(false);
  });
});
