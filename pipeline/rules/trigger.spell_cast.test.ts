// pipeline/rules/trigger.spell_cast.test.ts
import { describe, it, expect } from 'vitest';
import { rule } from './trigger.spell_cast';

describe('trigger.spell_cast', () => {
  it.each([
    ['whenever you cast a spell'],
    ['whenever you cast an instant spell'],
  ])('matches: %s', (text) => {
    expect(rule.match(text)).toBeTruthy();
  });

  it.each([
    ['create a token when you cast'],
  ])('does not match: %s', (text) => {
    expect(rule.match(text)).toBe(false);
  });
});
