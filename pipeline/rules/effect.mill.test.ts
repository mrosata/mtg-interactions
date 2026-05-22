import { describe, it, expect } from 'vitest';
import { rule } from './effect.mill';

describe('effect.mill', () => {
  it.each([
    ['mill 3 cards'],
    ['mill four cards'],
    ['mill seven cards'],
    ['target player mills four cards'],
    ['each opponent mills three cards'],
    ['put the top four cards of your library into your graveyard'],
    ['put the top three cards of their library into their graveyard'],
    ['mill 10 cards'],
  ])('matches: %s', (text) => {
    expect(rule.match(text)).toBeTruthy();
  });
  it.each([
    ['exile cards from your graveyard'],
    ['exile the top card of your library'],
    ['draw cards from your library'],
    ['scry 2'],
  ])('does not match: %s', (text) => {
    expect(rule.match(text)).toBe(false);
  });
});
