import { describe, it, expect } from 'vitest';
import { rule } from './effect.untap';

describe('effect.untap', () => {
  it.each([
    ['untap target creature'],
    ['untap target permanent'],
    ['untap up to two target creatures'],
    ['untap all creatures you control'],
    ['untap target artifact'],
    ['untap target nonland permanent'],
    // Regression (Yenna, Redtooth Regent): self-untap via card-name reference
    // ("untap Yenna" → "untap __self__" post-normalization). Self-untap is a
    // meaningful effect (lets a tap-cost activation be re-used).
    ['untap __self__, then scry 2'],
  ])('matches: %s', (text) => {
    expect(rule.match(text)).toBeTruthy();
  });

  it.each([
    ["doesn't untap during your untap step"],   // steady-state, not effect
    ['draw a card'],                             // unrelated
    ['tap target creature'],                     // opposite tag
    ['destroy target creature'],                 // unrelated
    ['flying'],                                  // unrelated
  ])('does not match: %s', (text) => {
    expect(rule.match(text)).toBe(false);
  });
});
