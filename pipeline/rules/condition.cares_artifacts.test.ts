import { describe, it, expect } from 'vitest';
import { rule } from './condition.cares_artifacts';

describe('condition.cares_artifacts', () => {
  it.each([
    ['whenever you cast an artifact spell, draw a card'],
    ['whenever an artifact you control enters, scry 1'],
    ['for each artifact you control, this creature gets +1/+0'],
    ['artifacts you control have indestructible'],
    ['if you control three or more artifacts, draw a card'],
    ['noncreature artifacts you control have ward 1'],
    ['as long as you control two or more artifacts, this creature gets +2/+0'],
    ['whenever this creature attacks while you control two or more artifacts, it gets +2/+1'],
    // v0.12.9 — "if an artifact entered the battlefield under your control
    // this turn" gating (Akal Pakal, First Among Equals).
    ['at the beginning of each player\'s end step, if an artifact entered the battlefield under your control this turn, look at the top two cards of your library'],
    ['if an artifact entered the battlefield under your control this turn, draw a card'],
  ])('matches: %s', (text) => {
    expect(rule.match(text)).toBeTruthy();
  });

  it.each([
    ['destroy target artifact'],                  // removal, not cares
    ['create a treasure token'],                  // treasures are artifacts but this is an effect
    ['this creature is an artifact creature'],    // typeline-like
    ['return target artifact card from your graveyard to your hand'],
    ['draw a card'],
  ])('does not match: %s', (text) => {
    expect(rule.match(text)).toBe(false);
  });
});
