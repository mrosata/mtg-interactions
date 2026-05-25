import { describe, it, expect } from 'vitest';
import { rule } from './effect.counter_modified';

describe('effect.counter_modified', () => {
  it.each([
    ['put a +1/+1 counter on'],
    ['remove a charge counter from'],
    ['place a loyalty counter on'],
    ['put 2 -1/-1 counters on'],
    ['put a counter on target creature'],
    // Named counters that weren't in the old alternation
    ['put three stun counters on it'],                // Freeze in Place, Galvanic Giant
    ['put a time counter on target permanent'],
    ['put a lore counter on it'],
    ['put an ice counter on'],
    // Variable-count framings
    ['put a number of +1/+1 counters equal to its power on each creature you control'], // Gruff Triplets
    ['put any number of -1/-1 counters on target creature'],
    ['put that many +1/+1 counters on'],
    // Regression (Picnic Ruiner — Stolen Goodies): "distribute N counters
    // among" — different verb from "put", same axis.
    ['distribute three +1/+1 counters among any number of target creatures you control'],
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
