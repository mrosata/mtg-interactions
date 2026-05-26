// pipeline/rules/trigger.creature_leaves_graveyard.test.ts
import { describe, it, expect } from 'vitest';
import { rule } from './trigger.creature_leaves_graveyard';

describe('trigger.creature_leaves_graveyard', () => {
  it.each([
    ['whenever a card leaves a graveyard'],
    ['whenever one or more cards are exiled from a graveyard'],
    // v0.12.9 — "when a creature card is exiled this way" follow-up trigger
    // anchored to a preceding "exile target card from a graveyard" clause
    // (Agatha's Soul Cauldron).
    ['{t}: exile target card from a graveyard. when a creature card is exiled this way, put a +1/+1 counter on target creature you control'],
    ['exile target creature card from a graveyard. when a card is exiled this way, draw a card'],
  ])('matches: %s', (text) => {
    expect(rule.match(text)).toBeTruthy();
  });

  it.each([
    ['return target card from a graveyard'],
    // "exiled this way" without a preceding "from a graveyard" clause is
    // a different exile pathway (e.g. exile from library/hand) — don't fire.
    ['exile the top card of your library. when a creature card is exiled this way, you may cast it'],
  ])('does not match: %s', (text) => {
    expect(rule.match(text)).toBe(false);
  });
});
