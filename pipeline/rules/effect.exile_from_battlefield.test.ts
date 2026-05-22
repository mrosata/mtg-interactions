import { describe, it, expect } from 'vitest';
import { rule } from './effect.exile_from_battlefield';

describe('effect.exile_from_battlefield', () => {
  it.each([
    ['exile target creature'],
    ['exile target permanent'],
    ['exile target nonland permanent'],
    ['exile target attacking creature'],
    ['exile target blocking creature'],
    // Replacement effect: Scorching Dragonfire-style.
    ['if that creature or planeswalker would die this turn, exile it instead'],
    ['if that creature would die, exile it instead'],
    ['exile all creatures'],
    ['exile each creature'],
  ])('matches: %s', (text) => {
    expect(rule.match(text)).toBeTruthy();
  });

  it.each([
    // Graveyard exile is a different effect.
    ['exile target creature card from a graveyard'],
    ['exile target card from your graveyard'],
    // Library / hand exile are also different.
    ['exile the top card of your library'],
    ['exile a card from your hand'],
  ])('does not match: %s', (text) => {
    expect(rule.match(text)).toBe(false);
  });
});
