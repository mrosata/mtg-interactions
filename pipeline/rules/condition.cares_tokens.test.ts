import { describe, it, expect } from 'vitest';
import { rule } from './condition.cares_tokens';

describe('condition.cares_tokens', () => {
  it.each([
    ['whenever a token you control enters, draw a card'],
    ['whenever you create a token, scry 1'],
    ['for each token you control, this creature gets +1/+0'],
    ['tokens you control get +1/+1 until end of turn'],
    ['if you control three or more tokens, draw a card'],
    ['creature tokens you control have haste'],
    ['treasure tokens you control are also food tokens'],
  ])('matches: %s', (text) => {
    expect(rule.match(text)).toBeTruthy();
  });

  it.each([
    ['create a token that is a copy of target creature'],   // effect, not condition
    ['create a 2/2 white knight creature token'],           // effect, not condition
    ['this token has flying'],                              // describes token, not payoff
    ['destroy target creature'],                            // unrelated
    ['draw a card'],                                        // unrelated
  ])('does not match: %s', (text) => {
    expect(rule.match(text)).toBe(false);
  });
});
