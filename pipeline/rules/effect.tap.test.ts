import { describe, it, expect } from 'vitest';
import { rule } from './effect.tap';

describe('effect.tap', () => {
  it.each([
    ['tap target creature'],
    ['tap target permanent'],
    ['tap target artifact'],
    ['tap up to two target creatures'],
    ['tap target nonland permanent'],
    ['tap target nonbasic land'],
  ])('matches: %s', (text) => {
    expect(rule.match(text)).toBeTruthy();
  });

  it.each([
    ['{t}: add {g}'],                                       // tap symbol (cost), not effect
    ["doesn't untap during your untap step"],               // steady-state property
    ['this creature enters tapped'],                        // ETB modifier
    ['draw a card'],                                        // unrelated
    ['destroy target creature'],                            // unrelated
    ['flying'],                                             // unrelated
  ])('does not match: %s', (text) => {
    expect(rule.match(text)).toBe(false);
  });
});
