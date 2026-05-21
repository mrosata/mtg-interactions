import { describe, it, expect, beforeEach } from 'vitest';
import { useDeckStore } from './deckStore';
import { db } from '../lib/db';

beforeEach(async () => {
  await db.decks.clear();
  useDeckStore.setState({ decks: [], activeDeckId: null });
});

describe('deckStore', () => {
  it('creates a new deck and sets it active', async () => {
    const id = await useDeckStore.getState().createDeck('My Deck');
    expect(useDeckStore.getState().activeDeckId).toBe(id);
    expect(useDeckStore.getState().decks).toHaveLength(1);
    expect(useDeckStore.getState().decks[0]?.name).toBe('My Deck');
  });

  it('adds a card to the active deck', async () => {
    const id = await useDeckStore.getState().createDeck('My Deck');
    await useDeckStore.getState().addCard('oracle-1', 1);
    const deck = useDeckStore.getState().decks.find((d) => d.id === id)!;
    expect(deck.cards).toEqual([{ oracleId: 'oracle-1', count: 1 }]);
  });

  it('increments count when adding the same card again', async () => {
    await useDeckStore.getState().createDeck('My Deck');
    await useDeckStore.getState().addCard('oracle-1', 1);
    await useDeckStore.getState().addCard('oracle-1', 3);
    const deck = useDeckStore.getState().decks[0];
    expect(deck?.cards[0]?.count).toBe(4);
  });

  it('removes a card when count reaches zero', async () => {
    await useDeckStore.getState().createDeck('My Deck');
    await useDeckStore.getState().addCard('oracle-1', 2);
    await useDeckStore.getState().removeCard('oracle-1', 2);
    expect(useDeckStore.getState().decks[0]?.cards).toEqual([]);
  });

  it('persists to IndexedDB and reloads', async () => {
    await useDeckStore.getState().createDeck('Persisted');
    await useDeckStore.getState().addCard('oracle-x', 1);
    // wipe in-memory state, reload from db
    useDeckStore.setState({ decks: [], activeDeckId: null });
    await useDeckStore.getState().load();
    expect(useDeckStore.getState().decks).toHaveLength(1);
    expect(useDeckStore.getState().decks[0]?.name).toBe('Persisted');
  });

  it('switches active deck', async () => {
    const id1 = await useDeckStore.getState().createDeck('A');
    const id2 = await useDeckStore.getState().createDeck('B');
    useDeckStore.getState().setActiveDeck(id1);
    expect(useDeckStore.getState().activeDeckId).toBe(id1);
    useDeckStore.getState().setActiveDeck(id2);
    expect(useDeckStore.getState().activeDeckId).toBe(id2);
  });
});
