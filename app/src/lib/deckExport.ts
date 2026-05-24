import type { Card } from '@shared/types';
import type { Deck } from './db';

export function deckToArenaText(deck: Deck, cards: Map<string, Card>): string {
  const cardLines = deck.cards
    .map((entry) => {
      const card = cards.get(entry.oracleId);
      if (!card) return null;
      return `${entry.count} ${card.name}`;
    })
    .filter((line): line is string => line !== null);

  return `About\nName ${deck.name}\n\nDeck\n${cardLines.join('\n')}`;
}
