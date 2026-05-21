// pipeline/rules/trigger.tapped_or_untapped.test.ts
import { describe, it, expect } from 'vitest';
import { rule } from './trigger.tapped_or_untapped';

describe('trigger.tapped_or_untapped', () => {
  it.each([
    ['whenever __self__ becomes tapped'],
    ['whenever a land you control is untapped'],
  ])('matches: %s', (text) => {
    expect(rule.match(text)).toBeTruthy();
  });

  it.each([
    ['tap target creature'],
  ])('does not match: %s', (text) => {
    expect(rule.match(text)).toBe(false);
  });
});
