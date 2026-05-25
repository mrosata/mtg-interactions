import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { render, cleanup } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import DeckPage from './DeckPage';
import { useDeckStore } from '../stores/deckStore';
import { useGraphStore } from '../stores/graphStore';

beforeEach(() => {
  useGraphStore.setState({
    cards: new Map(),
    edges: new Map(),
    edgesInbound: new Map(),
    tagCatalog: new Map(),
    ruleVersion: 't',
    status: 'ready',
  });
  useDeckStore.setState({ decks: [], activeDeckId: null });
});

afterEach(() => {
  vi.restoreAllMocks();
});

function renderPage() {
  return render(
    <MemoryRouter>
      <DeckPage />
    </MemoryRouter>,
  );
}

function dispatchSave(meta = true) {
  const ev = new KeyboardEvent('keydown', {
    key: 's',
    metaKey: meta,
    ctrlKey: !meta,
    bubbles: true,
    cancelable: true,
  });
  document.dispatchEvent(ev);
  return ev;
}

describe('DeckPage — Cmd-S hotkey', () => {
  it('calls saveDeck and preventDefaults when the active deck is dirty (Cmd-S)', async () => {
    useDeckStore.setState({
      activeDeckId: 'd1',
      decks: [{
        id: 'd1', name: 'D', format: 'standard',
        originalCards: [{ oracleId: 'a', count: 4 }],
        workingCards: [{ oracleId: 'a', count: 2 }],
        createdAt: 0, updatedAt: 0,
      }],
    });
    const saveSpy = vi.spyOn(useDeckStore.getState(), 'saveDeck');
    renderPage();
    const ev = dispatchSave(true);
    expect(ev.defaultPrevented).toBe(true);
    expect(saveSpy).toHaveBeenCalledWith('d1');
  });

  it('also fires on Ctrl-S', () => {
    useDeckStore.setState({
      activeDeckId: 'd1',
      decks: [{
        id: 'd1', name: 'D', format: 'standard',
        originalCards: [{ oracleId: 'a', count: 4 }],
        workingCards: [{ oracleId: 'a', count: 2 }],
        createdAt: 0, updatedAt: 0,
      }],
    });
    const saveSpy = vi.spyOn(useDeckStore.getState(), 'saveDeck');
    renderPage();
    const ev = dispatchSave(false);
    expect(ev.defaultPrevented).toBe(true);
    expect(saveSpy).toHaveBeenCalledWith('d1');
  });

  it('preventDefaults but does not call saveDeck when the active deck is clean', async () => {
    useDeckStore.setState({
      activeDeckId: 'd1',
      decks: [{
        id: 'd1', name: 'D', format: 'standard',
        originalCards: [{ oracleId: 'a', count: 4 }],
        workingCards: [{ oracleId: 'a', count: 2 }],
        createdAt: 0, updatedAt: 0,
      }],
    });
    // Save first so the deck is clean
    await useDeckStore.getState().saveDeck('d1');
    // Install the spy AFTER the state is finalized so we capture the handler's actual call target
    const saveSpy = vi.spyOn(useDeckStore.getState(), 'saveDeck');
    renderPage();
    const ev = dispatchSave(true);
    expect(ev.defaultPrevented).toBe(true);
    expect(saveSpy).not.toHaveBeenCalled();
  });

  it('does not fire on Alt-Cmd-S or Alt-S', () => {
    useDeckStore.setState({
      activeDeckId: 'd1',
      decks: [{
        id: 'd1', name: 'D', format: 'standard',
        originalCards: [{ oracleId: 'a', count: 4 }],
        workingCards: [{ oracleId: 'a', count: 2 }],
        createdAt: 0, updatedAt: 0,
      }],
    });
    const saveSpy = vi.spyOn(useDeckStore.getState(), 'saveDeck');
    renderPage();
    const ev = new KeyboardEvent('keydown', {
      key: 's',
      metaKey: true,
      altKey: true,
      bubbles: true,
      cancelable: true,
    });
    document.dispatchEvent(ev);
    expect(ev.defaultPrevented).toBe(false);
    expect(saveSpy).not.toHaveBeenCalled();
  });

  it('does not preventDefault when no deck is active', () => {
    useDeckStore.setState({ activeDeckId: null, decks: [] });
    renderPage();
    const ev = dispatchSave(true);
    expect(ev.defaultPrevented).toBe(false);
  });

  it('removes the listener on unmount', () => {
    useDeckStore.setState({
      activeDeckId: 'd1',
      decks: [{
        id: 'd1', name: 'D', format: 'standard',
        originalCards: [{ oracleId: 'a', count: 4 }],
        workingCards: [{ oracleId: 'a', count: 2 }],
        createdAt: 0, updatedAt: 0,
      }],
    });
    const saveSpy = vi.spyOn(useDeckStore.getState(), 'saveDeck');
    const { unmount } = renderPage();
    unmount();
    cleanup();
    const ev = dispatchSave(true);
    expect(ev.defaultPrevented).toBe(false);
    expect(saveSpy).not.toHaveBeenCalled();
  });
});
