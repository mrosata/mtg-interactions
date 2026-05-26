import { describe, it, expect } from 'vitest';
import { rule } from './effect.tutors_basic_land';

describe('effect.tutors_basic_land', () => {
  it.each([
    // Brave the Wilds / Lay of the Land
    ['search your library for a basic land card, reveal it, put it into your hand'],
    // Cultivate / Kodama's Reach
    ['search your library for up to two basic land cards'],
    // Variant
    ['search your library for a basic land card and put it onto the battlefield tapped'],
    ['search your library for up to three basic land cards'],
    // Regression (The Huntsman's Redemption): hybrid "A or B card" sharing
    // the trailing noun.
    ['search your library for a creature or basic land card, reveal it, put it into your hand'],
    // Regression (Clay-Fired Bricks): typed basic land — "basic Plains card".
    ['when this artifact enters, search your library for a basic plains card, reveal it, put it into your hand, then shuffle.'],
    ['search your library for a basic forest card'],
    ['search your library for up to two basic island cards'],
  ])('matches: %s', (text) => {
    expect(rule.match!(text)).toBeTruthy();
  });

  it.each([
    // Generic tutor — not basic-land-restricted
    ['search your library for a card'],
    ['search your library for a creature card'],
    // Non-basic land tutor
    ['search your library for a forest or a plains card'],
    // Mentions "land" but isn't a tutor
    ['destroy target land'],
    ['add one mana of any color'],
    ['flying'],
  ])('does not match: %s', (text) => {
    expect(rule.match!(text)).toBe(false);
  });
});
