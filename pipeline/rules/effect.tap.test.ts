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
    // Regression (Succumb to the Cold): "one or two" quantifier without
    // "up to" — the adjective slot needs to fit "one or two target ".
    ['tap one or two target creatures an opponent controls'],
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
    // Regression: Devouring Sugarmaw — "tap this creature" is a self-tap drawback
    // (cost or replacement), not a control/removal effect on another permanent.
    ['if you don\'t, tap this creature'],
    ['tap this creature: add one mana of any color'],
    ['tap __self__: draw a card'],
    ['tap this permanent and put a counter on it'],
    // Regression (Virtue of Strength): conditional "if you tap a basic land
    // for mana" is a mana-doubler modifier, not an imperative tap effect.
    ['if you tap a basic land for mana, it produces three times as much of that mana instead'],
    // Conditional "whenever you tap a land" — same shape, different conjunction.
    ['whenever you tap a land for mana, you gain 1 life'],
  ])('does not match: %s', (text) => {
    expect(rule.match(text)).toBe(false);
  });
});
