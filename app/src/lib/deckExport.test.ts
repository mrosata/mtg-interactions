import { describe, it, expect } from 'vitest';
import { deckToText } from './deckExport';
import type { Card } from '@shared/types';
import type { Deck } from './db';

const cards = new Map<string, Card>([
  ['a', { oracleId: 'a', name: 'Lightning Bolt', set: 't', printings: ['t'], collectorNumber: '1', manaCost: '{R}', cmc: 1, colors: ['R'], colorIdentity: ['R'], typeLine: 'Instant', types: ['Instant'], subtypes: [], supertypes: [], oracleText: '', keywords: [], power: null, toughness: null, rarity: 'common', imageUrl: '', tags: [] }],
  ['b', { oracleId: 'b', name: 'Counterspell', set: 't', printings: ['t'], collectorNumber: '2', manaCost: '{U}{U}', cmc: 2, colors: ['U'], colorIdentity: ['U'], typeLine: 'Instant', types: ['Instant'], subtypes: [], supertypes: [], oracleText: '', keywords: [], power: null, toughness: null, rarity: 'common', imageUrl: '', tags: [] }],
]);

const deck: Deck = {
  id: 'd', name: 'd', format: 'standard',
  cards: [{ oracleId: 'a', count: 4 }, { oracleId: 'b', count: 2 }],
  createdAt: 0, updatedAt: 0,
};

describe('deckToText', () => {
  it('emits one line per stack with count and name', () => {
    expect(deckToText(deck, cards)).toBe('4 Lightning Bolt\n2 Counterspell');
  });

  it('skips unknown cards', () => {
    const d: Deck = { ...deck, cards: [...deck.cards, { oracleId: 'missing', count: 1 }] };
    expect(deckToText(d, cards)).toBe('4 Lightning Bolt\n2 Counterspell');
  });
});
