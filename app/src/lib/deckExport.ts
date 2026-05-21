import type { Card } from '@shared/types';
import type { Deck } from './db';

export function deckToText(deck: Deck, cards: Map<string, Card>): string {
  return deck.cards
    .map((entry) => {
      const card = cards.get(entry.oracleId);
      if (!card) return null;
      return `${entry.count} ${card.name}`;
    })
    .filter((line): line is string => line !== null)
    .join('\n');
}
