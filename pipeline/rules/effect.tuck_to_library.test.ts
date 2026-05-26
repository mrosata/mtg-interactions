import { describe, it, expect } from 'vitest';
import { rule } from './effect.tuck_to_library';

describe('effect.tuck_to_library', () => {
  it.each([
    // Horned Loch-Whale's Lagoon Breach — soft-bounce-to-library.
    ['the owner of target attacking creature you don\'t control puts it on their choice of the top or bottom of their library'],
    // Memory Lapse / Sudden Setback shape — owner-puts-spell.
    ['the owner of target spell or nonland permanent puts it on their choice of the top or bottom of their library'],
    // Graveyard-tuck — Tomb Trawler, Hoverstone Pilgrim, Malevolent Chandelier.
    ['put target card from a graveyard on the bottom of its owner\'s library'],
    ['put target card from your graveyard on the bottom of your library'],
    ['put target creature card from your graveyard on top of your library'],
    // Permanent tuck — The Spot's Portal.
    ['put target creature on the bottom of its owner\'s library'],
    // Adventure-card tuck — Aquatic Alchemist's Bubble Up.
    ['put target instant or sorcery card from your graveyard on top of your library'],
  ])('matches: %s', (text) => {
    expect(rule.match!(text)).toBeTruthy();
  });

  it.each([
    // Scry-style: "look at the top N, put the rest on the bottom" — cards
    // never left the library, so it's not a tuck removal.
    ['look at the top four cards of your library, then put up to two of them back on top of your library in any order and the rest into your graveyard'],
    ['put the rest on the bottom of your library'],
    // Bounce to hand — different removal axis.
    ['return target creature to its owner\'s hand'],
    // Mill — graveyard, not library.
    ['mill three cards'],
    // Tutor (search-then-shuffle).
    ['search your library for a card, reveal it, put it into your hand, then shuffle'],
    // Scry — no zone change.
    ['scry 2'],
    // Counter — counters in spell-stack sense.
    ['counter target spell'],
  ])('does not match: %s', (text) => {
    expect(rule.match!(text)).toBe(false);
  });
});
