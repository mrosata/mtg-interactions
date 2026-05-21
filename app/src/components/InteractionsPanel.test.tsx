// app/src/components/InteractionsPanel.test.tsx
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import InteractionsPanel from './InteractionsPanel';
import { useGraphStore } from '../stores/graphStore';
import type { Card, InteractionEdge, TagDef } from '@shared/types';

function card(id: string, name: string, colors: any[] = []): Card {
  return {
    oracleId: id, name, set: 't', collectorNumber: '1',
    manaCost: null, cmc: 0, colors, colorIdentity: colors,
    typeLine: '', types: [], subtypes: [], supertypes: [],
    oracleText: '', keywords: [], power: null, toughness: null,
    rarity: 'common', imageUrl: '', tags: [],
  };
}

const edge: InteractionEdge = {
  source: 'A', target: 'B',
  reason: { sourceTagId: 'effect.create_token', targetTagId: 'trigger.creature_etb', direction: 'source_produces_for_target' },
};
const tagDefs: TagDef[] = [
  { tagId: 'effect.create_token', axis: 'effect', label: 'Creates tokens', description: '', pairsWith: [] },
  { tagId: 'trigger.creature_etb', axis: 'trigger', label: 'Triggers on ETB', description: '', pairsWith: [] },
];

describe('InteractionsPanel', () => {
  beforeEach(() => {
    useGraphStore.setState({
      cards: new Map([['A', card('A', 'AlphaCard')], ['B', card('B', 'BetaCard', ['R'])]]),
      edges: new Map([['A', [edge]]]),
      edgesInbound: new Map([['B', [edge]]]),
      tagCatalog: new Map(tagDefs.map((t) => [t.tagId, t])),
      ruleVersion: 't', status: 'ready',
    });
  });

  it('renders neighbors with reason labels', () => {
    render(<InteractionsPanel oracleId="A" onFocusCard={() => {}} />);
    expect(screen.getByText('BetaCard')).toBeInTheDocument();
    expect(screen.getByText(/Creates tokens/)).toBeInTheDocument();
    expect(screen.getByText(/Triggers on ETB/)).toBeInTheDocument();
  });

  it('calls onFocusCard when a neighbor is clicked', () => {
    const onFocus = vi.fn();
    render(<InteractionsPanel oracleId="A" onFocusCard={onFocus} />);
    fireEvent.click(screen.getByRole('button', { name: /BetaCard/ }));
    expect(onFocus).toHaveBeenCalledWith('B');
  });
});
