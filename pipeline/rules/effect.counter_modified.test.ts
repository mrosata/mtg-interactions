import { describe, it, expect } from 'vitest';
import { rule } from './effect.counter_modified';

describe('effect.counter_modified', () => {
  it.each([
    ['put a +1/+1 counter on'],
    ['remove a charge counter from'],
    ['place a loyalty counter on'],
    ['put 2 -1/-1 counters on'],
    ['put a counter on target creature'],
  ])('matches: %s', (text) => {
    expect(rule.match(text)).toBeTruthy();
  });
  it.each([
    ['whenever a counter is placed'],
    ['if it has a counter on it'],
    ['for each counter on this permanent'],
  ])('does not match: %s', (text) => {
    expect(rule.match(text)).toBe(false);
  });
});
