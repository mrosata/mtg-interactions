import { describe, it, expect } from 'vitest';
import { rule } from './effect.impulse_draw';

describe('effect.impulse_draw', () => {
  it.each([
    // Breeches, Eager Pillager — "you may play it this turn"
    ['exile the top card of your library. you may play it this turn.'],
    // Inti, Seneschal of the Sun — "play that card until your next end step"
    ['exile the top card of your library. you may play that card until your next end step.'],
    // "Play it until end of turn" variant
    ['exile the top card of your library. you may play it until end of turn.'],
    // Without "may" — forced play
    ['exile the top card of your library. play it this turn.'],
  ])('matches: %s', (text) => {
    expect(rule.match!(text)).toBeTruthy();
  });

  it.each([
    // Pure mill — no play-from-exile clause
    ['exile the top card of your library.'],
    // Tutor / library search — different mechanic
    ['search your library for a card.'],
    // Plain card draw
    ['draw a card.'],
    // Reanimate — different source zone
    ['return target creature card from your graveyard to the battlefield.'],
  ])('does not match: %s', (text) => {
    expect(rule.match!(text)).toBe(false);
  });
});
