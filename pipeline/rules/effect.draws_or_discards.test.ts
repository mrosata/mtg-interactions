import { describe, it, expect } from 'vitest';
import { rule } from './effect.draws_or_discards';

describe('effect.draws_or_discards', () => {
  it.each([
    ['draw a card'],
    ['discard 2 cards'],
    ['you draw a card'],
    ['you discard a card'],
    ['draw 2 cards'],
    // Scryfall oracle text spells out small counts.
    ['draw three cards'],
    ['draw two cards'],
    ['draw seven cards'],
    ['discard three cards'],
  ])('matches: %s', (text) => {
    expect(rule.match(text)).toBeTruthy();
  });
  it.each([
    ['whenever you draw a card'],
    ['if you would draw a card'],
    ['each time you draw a card'],
  ])('does not match: %s', (text) => {
    expect(rule.match(text)).toBe(false);
  });
});
