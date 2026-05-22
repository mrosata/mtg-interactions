import { describe, it, expect } from 'vitest';
import { rule } from './effect.create_clue';

describe('effect.create_clue', () => {
  it.each([
    ['create a clue token'],
    ['create two clue tokens'],
    ['create a tapped clue token'],
    ['create x clue tokens'],
    ['create three clue tokens'],
  ])('matches: %s', (text) => {
    expect(rule.match(text)).toBeTruthy();
  });

  it.each([
    ['create a creature token'],            // wrong token type
    ['create a treasure token'],            // wrong token type
    ['create a food token'],                // wrong token type
    ['sacrifice a clue'],                   // consuming, not creating
    ['draw a card'],                        // unrelated
  ])('does not match: %s', (text) => {
    expect(rule.match(text)).toBe(false);
  });
});
