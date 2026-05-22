import { describe, it, expect } from 'vitest';
import { rule } from './condition.cares_graveyard';

describe('condition.cares_graveyard', () => {
  it.each([
    ['for each card in your graveyard, this creature gets +1/+0'],
    ['this creature\'s power is equal to the number of creature cards in your graveyard'],
    ['as long as there are five or more cards in your graveyard, this creature has menace'],
    ['if there are ten or more cards in your graveyard, draw a card'],
    ['whenever a creature card is put into a graveyard from anywhere, scry 1'],
    ['this creature\'s power equals the number of creature cards in all graveyards'],
    ['cards in your graveyard'],
  ])('matches: %s', (text) => {
    expect(rule.match(text)).toBeTruthy();
  });

  it.each([
    ['exile target card from a graveyard'],                  // effect, not condition
    ['return target creature card from your graveyard to the battlefield'],  // reanimate
    ['target player mills four cards'],                      // mill
    ['put the top three cards of your library into your graveyard'],         // self-mill effect
    ['draw a card'],
  ])('does not match: %s', (text) => {
    expect(rule.match(text)).toBe(false);
  });
});
