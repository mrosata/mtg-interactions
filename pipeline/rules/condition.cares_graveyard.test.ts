import { describe, it, expect } from 'vitest';
import { rule } from './condition.cares_graveyard';
import type { Card } from '../../shared/types';

function mk(opts: { keywords?: string[]; oracle?: string }): Card {
  return {
    oracleId: 'x',
    name: 'X',
    set: 'tst',
    printings: ['tst'],
    collectorNumber: '1',
    typeLine: 'Sorcery',
    types: ['Sorcery'],
    subtypes: [],
    manaCost: '{2}{U}',
    keywords: opts.keywords ?? [],
    colors: [],
    colorIdentity: [],
    oracleText: opts.oracle ?? '',
    imageUrl: '',
    legalities: {},
  } as unknown as Card;
}

describe('condition.cares_graveyard', () => {
  it.each([
    ['for each card in your graveyard, this creature gets +1/+0'],
    ['this creature\'s power is equal to the number of creature cards in your graveyard'],
    ['as long as there are five or more cards in your graveyard, this creature has menace'],
    ['if there are ten or more cards in your graveyard, draw a card'],
    ['whenever a creature card is put into a graveyard from anywhere, scry 1'],
    ['this creature\'s power equals the number of creature cards in all graveyards'],
    ['cards in your graveyard'],
    // Cards that *consume* graveyard content are also payoffs for self-mill —
    // they need the yard to be full to do anything. Pair them with mill.
    ['exile target card from a graveyard'],
    ['return target creature card from your graveyard to the battlefield'],
    ['return target creature card from your graveyard to your hand'],
    ['each player returns all creature cards from their graveyard to the battlefield'],
  ])('matches: %s', (text) => {
    expect(rule.match(text)).toBeTruthy();
  });

  it.each([
    ['target player mills four cards'],                      // mill (producer, not consumer)
    ['put the top three cards of your library into your graveyard'],         // self-mill producer
    ['draw a card'],
    // bounce: card came from battlefield, not graveyard
    ['return target creature to its owner\'s hand'],
  ])('does not match: %s', (text) => {
    expect(rule.match!(text)).toBe(false);
  });

  // Cast-from-graveyard keywords imply caring about the graveyard zone — the
  // mechanic only activates from that zone. Reminder text is stripped before
  // rules run, so we fall back to the Scryfall `keywords` array.
  it.each([
    ['Harmonize'],
    ['Flashback'],
    ['Disturb'],
    ['Embalm'],
    ['Eternalize'],
    ['Encore'],
    ['Escape'],
    ['Jump-start'],
    ['Unearth'],
  ])('matches via cast-from-graveyard keyword: %s', (kw) => {
    expect(rule.matchCard!(mk({ keywords: [kw] }), '')).toBeTruthy();
  });

  it('does not match cards without cast-from-graveyard keywords', () => {
    expect(rule.matchCard!(mk({ keywords: ['Flying', 'Lifelink'] }), 'flying / lifelink')).toBe(false);
  });
});
