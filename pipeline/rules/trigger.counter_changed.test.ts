// pipeline/rules/trigger.counter_changed.test.ts
import { describe, it, expect } from 'vitest';
import { rule } from './trigger.counter_changed';

describe('trigger.counter_changed', () => {
  it.each([
    ['whenever a +1/+1 counter is placed on'],
    ['whenever one or more counters are removed from'],
  ])('matches: %s', (text) => {
    expect(rule.match(text)).toBeTruthy();
  });

  it.each([
    ['put a +1/+1 counter on'],
  ])('does not match: %s', (text) => {
    expect(rule.match(text)).toBe(false);
  });
});
