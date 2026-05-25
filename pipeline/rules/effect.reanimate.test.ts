import { describe, it, expect } from 'vitest';
import { rule } from './effect.reanimate';

describe('effect.reanimate', () => {
  it.each([
    ['return target creature card from a graveyard to the battlefield'],
    ['return target creature card from your graveyard to the battlefield'],
    ['return target card from a graveyard to the battlefield'],
    ['return a creature card that was in a graveyard to the battlefield'],
    // mass reanimate (Bringer of the Last Gift)
    ["each player returns all creature cards from their graveyard that weren't put there this way to the battlefield"],
    // plural-object variants
    ['return all creature cards from your graveyard to the battlefield'],
    // opponent's graveyard
    ["return target creature card from an opponent's graveyard to the battlefield"],
    // "any graveyard"
    ['return target creature card from any graveyard to the battlefield'],
    // Regression (Return Triumphant): modifiers between "card" and "from"
    // ("with mana value 3 or less", "with power 3 or less", etc.)
    ['return target creature card with mana value 3 or less from your graveyard to the battlefield'],
    ['return target creature card with power 2 or less from your graveyard to the battlefield'],
    // Regression (Virtue of Persistence): "put ... onto the battlefield" form
    // (verb `put` instead of `return`, preposition `onto` instead of `to`).
    // The canonical reanimator phrasing on many staples and saga abilities.
    ['put target creature card from a graveyard onto the battlefield under your control'],
    ['put target creature card from your graveyard onto the battlefield'],
  ])('matches: %s', (text) => {
    expect(rule.match(text)).toBeTruthy();
  });
  it.each([
    ["return target creature to its owner's hand"],
    ['return target permanent to the battlefield'],
    // recursion-to-hand must not be confused with reanimation (P1.3 axis)
    ['return target creature card from your graveyard to your hand'],
    // unrelated graveyard mention with a battlefield-return token
    ['whenever a card is put into a graveyard, return target creature token to the battlefield'],
  ])('does not match: %s', (text) => {
    expect(rule.match(text)).toBe(false);
  });
});
