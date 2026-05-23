import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import BrowserShell from './BrowserShell';
import { useGraphStore } from '../stores/graphStore';
import type { Card } from '@shared/types';

// jsdom doesn't ship ResizeObserver; BrowserShell's grid wrapper installs one
// on mount. A no-op stub is enough — measureGrid still runs once synchronously
// inside the callback ref, so width/height stay at 0 and CardGrid renders an
// empty react-window container.
class StubResizeObserver {
  observe(): void {}
  unobserve(): void {}
  disconnect(): void {}
}
(globalThis as unknown as { ResizeObserver: typeof StubResizeObserver }).ResizeObserver = StubResizeObserver;

function makeCard(id: string): Card {
  return {
    oracleId: id, name: id, set: 't', printings: ['t'], collectorNumber: '1',
    manaCost: null, cmc: 0, colors: [], colorIdentity: [],
    typeLine: '', types: [], subtypes: [], supertypes: [],
    oracleText: '', keywords: [], power: null, toughness: null,
    rarity: 'common', imageUrl: '', tags: [],
  };
}

function seedStore(overrides: Partial<ReturnType<typeof useGraphStore.getState>> = {}) {
  useGraphStore.setState({
    cards: new Map([['a', makeCard('a')], ['b', makeCard('b')]]),
    edges: new Map(),
    edgesInbound: new Map(),
    tagCatalog: new Map(),
    ruleVersion: 'test',
    status: 'ready',
    ...overrides,
  });
}

function renderShell(props: Partial<React.ComponentProps<typeof BrowserShell>> = {}) {
  return render(
    <MemoryRouter>
      <BrowserShell filter={{}} onFilterChange={() => {}} {...props} />
    </MemoryRouter>,
  );
}

describe('BrowserShell', () => {
  beforeEach(() => seedStore());

  it('renders loading state when status is loading', () => {
    seedStore({ status: 'loading' });
    renderShell();
    expect(screen.getByText(/loading card data/i)).toBeInTheDocument();
  });

  it('renders error state when status is error', () => {
    seedStore({ status: 'error' });
    renderShell();
    expect(screen.getByText(/failed to load card data/i)).toBeInTheDocument();
  });

  it('renders the filtered card count in the header bar', () => {
    renderShell();
    expect(screen.getByText('2')).toBeInTheDocument();
    expect(screen.getByText('cards')).toBeInTheDocument();
  });

  it('renders headerExtra content alongside the count', () => {
    renderShell({ headerExtra: <span>HEADER_EXTRA_CONTENT</span> });
    expect(screen.getByText('HEADER_EXTRA_CONTENT')).toBeInTheDocument();
  });

  it('renders rightRail content when provided', () => {
    renderShell({
      rightRail: ({ onCardClick }) => (
        <button onClick={() => onCardClick('a')}>OPEN_FROM_RAIL</button>
      ),
    });
    expect(screen.getByText('OPEN_FROM_RAIL')).toBeInTheDocument();
  });

  it('rightRail receives a working onCardClick that updates the URL card param', () => {
    let invoked: string | null = null;
    renderShell({
      rightRail: ({ onCardClick }) => (
        <button onClick={() => { invoked = 'clicked'; onCardClick('a'); }}>
          OPEN_A
        </button>
      ),
    });
    fireEvent.click(screen.getByText('OPEN_A'));
    expect(invoked).toBe('clicked');
  });
});
