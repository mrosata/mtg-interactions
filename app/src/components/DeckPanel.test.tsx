import { describe, it, expect, beforeEach } from 'vitest';
import { vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import DeckPanel from './DeckPanel';
import { STORAGE_KEY } from '../lib/useDeckPanelCollapsed';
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
      originalCards: [{ oracleId: 'bolt', count: 4 }, { oracleId: 'bear', count: 4 }],
      workingCards: [{ oracleId: 'bolt', count: 4 }, { oracleId: 'bear', count: 4 }],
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
    expect(screen.queryByLabelText(/collapse deck panel/i)).not.toBeInTheDocument();
  });

  it('renders a readable fallback for unknown cards not in the loaded artifact', () => {
    useDeckStore.setState({
      activeDeckId: 'd1',
      decks: [{
        id: 'd1', name: 'My Deck', format: 'standard',
        originalCards: [{ oracleId: 'aaaaaaaa-bbbb-cccc-dddd-eeeeeeeeeeee', count: 1 }],
        workingCards: [{ oracleId: 'aaaaaaaa-bbbb-cccc-dddd-eeeeeeeeeeee', count: 1 }],
        createdAt: 0, updatedAt: 0,
      }],
    });
    render(<DeckPanel />);
    expect(screen.getByText(/Unknown card \(oracleId: aaaaaaaa\)/)).toBeInTheDocument();
    expect(screen.queryByText('aaaaaaaa-bbbb-cccc-dddd-eeeeeeeeeeee')).not.toBeInTheDocument();
  });

  it('renders the persisted name when an unknown card was saved with one', () => {
    useDeckStore.setState({
      activeDeckId: 'd1',
      decks: [{
        id: 'd1', name: 'My Deck', format: 'standard',
        originalCards: [{ oracleId: 'aaaaaaaa-bbbb-cccc-dddd-eeeeeeeeeeee', count: 1, name: 'Rotated Card' }],
        workingCards: [{ oracleId: 'aaaaaaaa-bbbb-cccc-dddd-eeeeeeeeeeee', count: 1, name: 'Rotated Card' }],
        createdAt: 0, updatedAt: 0,
      }],
    });
    render(<DeckPanel />);
    expect(screen.getByText('Rotated Card')).toBeInTheDocument();
    expect(screen.queryByText(/Unknown card \(oracleId:/)).not.toBeInTheDocument();
  });
});

describe('DeckPanel — collapse toggle', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('starts expanded by default and shows the collapse chevron', () => {
    render(<DeckPanel />);
    expect(screen.getByLabelText(/collapse deck panel/i)).toBeInTheDocument();
    expect(screen.getByText(/Instants/)).toBeInTheDocument();
  });

  it('collapses when the chevron is clicked', () => {
    render(<DeckPanel />);
    fireEvent.click(screen.getByLabelText(/collapse deck panel/i));
    expect(screen.queryByText(/Instants/)).not.toBeInTheDocument();
    expect(screen.getByLabelText(/expand deck panel/i)).toBeInTheDocument();
  });

  it('persists the collapsed state to localStorage', () => {
    render(<DeckPanel />);
    fireEvent.click(screen.getByLabelText(/collapse deck panel/i));
    expect(window.localStorage.getItem(STORAGE_KEY)).toBe('true');
  });

  it('hydrates collapsed state from localStorage', () => {
    window.localStorage.setItem(STORAGE_KEY, 'true');
    render(<DeckPanel />);
    expect(screen.getByLabelText(/expand deck panel/i)).toBeInTheDocument();
    expect(screen.queryByText(/Instants/)).not.toBeInTheDocument();
  });

  it('clicking a collapsed pill expands and scrolls to that type', () => {
    const scrollSpy = vi.fn();
    Element.prototype.scrollIntoView = scrollSpy;
    window.localStorage.setItem(STORAGE_KEY, 'true');
    render(<DeckPanel />);
    fireEvent.click(screen.getByRole('button', { name: /jump to instants/i }));
    expect(screen.getByLabelText(/collapse deck panel/i)).toBeInTheDocument();
    return Promise.resolve().then(() => {
      expect(scrollSpy).toHaveBeenCalled();
    });
  });
});

describe('DeckPanel — dirty state, Save, Discard', () => {
  it('does not render a "*" in the title when the deck is clean', () => {
    useDeckStore.setState({
      activeDeckId: 'd1',
      decks: [{
        id: 'd1', name: 'My Deck', format: 'standard',
        originalCards: [{ oracleId: 'bolt', count: 4 }],
        workingCards: [{ oracleId: 'bolt', count: 4 }],
        createdAt: 0, updatedAt: 0,
      }],
    });
    render(<DeckPanel />);
    const title = screen.getByRole('heading', { name: /my deck/i });
    expect(title.textContent).not.toMatch(/\*/);
  });

  it('renders a "*" suffix in the title when the deck is dirty', () => {
    useDeckStore.setState({
      activeDeckId: 'd1',
      decks: [{
        id: 'd1', name: 'My Deck', format: 'standard',
        originalCards: [{ oracleId: 'bolt', count: 4 }],
        workingCards: [{ oracleId: 'bolt', count: 2 }],
        createdAt: 0, updatedAt: 0,
      }],
    });
    render(<DeckPanel />);
    const title = screen.getByRole('heading', { name: /my deck/i });
    expect(title.textContent).toMatch(/\*$/);
  });

  it('Save and Discard buttons are disabled when the deck is clean', () => {
    useDeckStore.setState({
      activeDeckId: 'd1',
      decks: [{
        id: 'd1', name: 'My Deck', format: 'standard',
        originalCards: [{ oracleId: 'bolt', count: 4 }],
        workingCards: [{ oracleId: 'bolt', count: 4 }],
        createdAt: 0, updatedAt: 0,
      }],
    });
    render(<DeckPanel />);
    expect(screen.getByRole('button', { name: /^save$/i })).toBeDisabled();
    expect(screen.getByRole('button', { name: /^discard$/i })).toBeDisabled();
  });

  it('Save and Discard buttons are enabled when the deck is dirty', () => {
    useDeckStore.setState({
      activeDeckId: 'd1',
      decks: [{
        id: 'd1', name: 'My Deck', format: 'standard',
        originalCards: [{ oracleId: 'bolt', count: 4 }],
        workingCards: [{ oracleId: 'bolt', count: 2 }],
        createdAt: 0, updatedAt: 0,
      }],
    });
    render(<DeckPanel />);
    expect(screen.getByRole('button', { name: /^save$/i })).toBeEnabled();
    expect(screen.getByRole('button', { name: /^discard$/i })).toBeEnabled();
  });

  it('clicking Save invokes saveDeck and clears dirty indicators', async () => {
    useDeckStore.setState({
      activeDeckId: 'd1',
      decks: [{
        id: 'd1', name: 'My Deck', format: 'standard',
        originalCards: [{ oracleId: 'bolt', count: 4 }],
        workingCards: [{ oracleId: 'bolt', count: 2 }],
        createdAt: 0, updatedAt: 0,
      }],
    });
    render(<DeckPanel />);
    fireEvent.click(screen.getByRole('button', { name: /^save$/i }));
    await waitFor(() => {
      const title = screen.getByRole('heading', { name: /my deck/i });
      expect(title.textContent).not.toMatch(/\*/);
    });
    expect(screen.getByRole('button', { name: /^save$/i })).toBeDisabled();
  });

  it('clicking Discard invokes discardChanges and clears dirty indicators', async () => {
    useDeckStore.setState({
      activeDeckId: 'd1',
      decks: [{
        id: 'd1', name: 'My Deck', format: 'standard',
        originalCards: [{ oracleId: 'bolt', count: 4 }],
        workingCards: [{ oracleId: 'bolt', count: 2 }],
        createdAt: 0, updatedAt: 0,
      }],
    });
    render(<DeckPanel />);
    fireEvent.click(screen.getByRole('button', { name: /^discard$/i }));
    await waitFor(() => {
      const title = screen.getByRole('heading', { name: /my deck/i });
      expect(title.textContent).not.toMatch(/\*/);
    });
    expect(useDeckStore.getState().decks[0]!.workingCards).toEqual([{ oracleId: 'bolt', count: 4 }]);
  });
});
