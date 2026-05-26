import { describe, it, expect } from 'vitest';
import { rule } from './condition.cares_exile_pile';

describe('condition.cares_exile_pile', () => {
  it.each([
    // Ashiok −7 — scales by exiled mana value.
    ['where x is the total mana value of cards you own in exile'],
    // Cosmogoyf / Slime Against Humanity — "cards you own in exile" as a counter.
    ['__self__\'s power and toughness are each equal to the number of cards you own in exile'],
    // "cards exiled with __self__" — Soul Cauldron, Valgavoth, Maralen.
    ['for each card exiled with __self__'],
    ['as long as a card exiled with __self__ is in exile'],
    ['cards exiled with __self__'],
    // Regression (Intrepid Paleontologist): "cards you own exiled with this
    // creature" — uses "this creature" rather than __self__, with an
    // intervening "you own" qualifier.
    ['you may cast dinosaur creature spells from among cards you own exiled with this creature.'],
    ['for each card exiled with this artifact'],
    // "card was put into exile this turn" — Ashiok's Nightmare tokens.
    ['if a card was put into exile this turn'],
  ])('matches: %s', (text) => {
    expect(rule.match!(text)).toBeTruthy();
  });

  it.each([
    // Different zones.
    ['return target card from your graveyard'],
    ['cards in your hand'],
    ['exile target creature'],
    // Mere act of exiling without referring to the pile.
    ['exile the top card of your library'],
    // "exile zone" reference but no scaling/gating.
    ['this card is exiled'],
  ])('does not match: %s', (text) => {
    expect(rule.match!(text)).toBe(false);
  });
});
