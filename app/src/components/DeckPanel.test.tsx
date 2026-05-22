import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import DeckPanel from './DeckPanel';
import { useGraphStore } from '../stores/graphStore';
import { useDeckStore } from '../stores/deckStore';
import type { Card } from '@shared/types';

function card(id: string, name: string, types: string[], cmc: number): Card {
  return {
    oracleId: id, name, set: 't', printings: ['t'], collectorNumber: '1',
    manaCost: null, cmc, colors: [], colorIdentity: [],
    typeLine: '', types, subtypes: [], supertypes: [],
    oracleText: '', keywords: [], power: null, toughness: null,
    rarity: 'common', imageUrl: '', tags: [],
  };
}

beforeEach(() => {
  useGraphStore.setState({
    cards: new Map([
      ['bolt', card('bolt', 'Lightning Bolt', ['Instant'], 1)],
      ['bear', card('bear', 'Grizzly Bears', ['Creature'], 2)],
    ]),
    edges: new Map(), edgesInbound: new Map(), tagCatalog: new Map(),
    ruleVersion: 't', status: 'ready',
  });
  useDeckStore.setState({
    activeDeckId: 'd1',
    decks: [{
      id: 'd1', name: 'My Deck', format: 'standard',
      cards: [{ oracleId: 'bolt', count: 4 }, { oracleId: 'bear', count: 4 }],
      createdAt: 0, updatedAt: 0,
    }],
  });
});

describe('DeckPanel', () => {
  it('groups cards by type', () => {
    render(<DeckPanel />);
    expect(screen.getByText(/Instants/)).toBeInTheDocument();
    expect(screen.getByText(/Creatures/)).toBeInTheDocument();
  });

  it('shows total card count', () => {
    render(<DeckPanel />);
    expect(screen.getByText(/8 cards/)).toBeInTheDocument();
  });

  it('shows legality warnings', () => {
    render(<DeckPanel />);
    expect(screen.getByText(/at least 60/)).toBeInTheDocument();
  });

  it('renders empty state when no active deck', () => {
    useDeckStore.setState({ activeDeckId: null, decks: [] });
    render(<DeckPanel />);
    expect(screen.getByText(/No active deck/)).toBeInTheDocument();
  });
});
