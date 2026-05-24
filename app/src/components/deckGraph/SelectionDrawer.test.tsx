import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import SelectionDrawer from './SelectionDrawer';
import type { GraphNode, GraphEdge } from '../../lib/deckGraph';
import type { Card } from '@shared/types';

function makeCard(id: string, name: string): Card {
  return {
    oracleId: id, name, set: 'tst', printings: ['tst'], collectorNumber: '1',
    manaCost: '{2}{B}{B}', cmc: 4, colors: ['B'], colorIdentity: ['B'],
    typeLine: 'Creature — Demon', types: ['Creature'], subtypes: ['Demon'], supertypes: [],
    oracleText: 'Flying.', keywords: [], power: '4', toughness: '4',
    rarity: 'rare', imageUrl: 'https://example.com/img.png', tags: [],
  };
}

function makeNode(cls: 'deck' | 'candidate', id = 'bloodgift'): GraphNode {
  return { id, cls, card: makeCard(id, 'Bloodgift Demon'), radius: 14, edgeCount: 2 };
}

function makeEdge(): GraphEdge {
  return {
    source: 'sheoldred', target: 'bloodgift',
    dominantFamily: 'lifegain', totalEdgeCount: 2, weight: 2,
    familyBreakdown: [{ familyId: 'lifegain', count: 2, score: 1.3 }],
  };
}

describe('SelectionDrawer', () => {
  it('renders the card name, image, and type line', () => {
    render(
      <SelectionDrawer node={makeNode('candidate')} incidentEdges={[makeEdge()]}
        deckCount={0} onAdd={vi.fn()} onRemoveOne={vi.fn()} onRemoveAll={vi.fn()} onClose={vi.fn()} />,
    );
    expect(screen.getByText('Bloodgift Demon')).toBeInTheDocument();
    expect(screen.getByText(/Creature — Demon/)).toBeInTheDocument();
    expect(screen.getByRole('img', { name: 'Bloodgift Demon' })).toHaveAttribute('src', 'https://example.com/img.png');
  });

  it('shows "Add to deck" for a candidate and calls onAdd', () => {
    const onAdd = vi.fn();
    render(
      <SelectionDrawer node={makeNode('candidate')} incidentEdges={[makeEdge()]}
        deckCount={0} onAdd={onAdd} onRemoveOne={vi.fn()} onRemoveAll={vi.fn()} onClose={vi.fn()} />,
    );
    fireEvent.click(screen.getByRole('button', { name: /Add to deck/i }));
    expect(onAdd).toHaveBeenCalled();
  });

  it('shows "Remove one copy" for a deck member with count > 0', () => {
    const onRemoveOne = vi.fn();
    render(
      <SelectionDrawer node={makeNode('deck')} incidentEdges={[makeEdge()]}
        deckCount={2} onAdd={vi.fn()} onRemoveOne={onRemoveOne} onRemoveAll={vi.fn()} onClose={vi.fn()} />,
    );
    fireEvent.click(screen.getByRole('button', { name: /Remove one copy/i }));
    expect(onRemoveOne).toHaveBeenCalled();
  });

  it('requires confirmation for "Remove all copies"', () => {
    const onRemoveAll = vi.fn();
    render(
      <SelectionDrawer node={makeNode('deck')} incidentEdges={[makeEdge()]}
        deckCount={3} onAdd={vi.fn()} onRemoveOne={vi.fn()} onRemoveAll={onRemoveAll} onClose={vi.fn()} />,
    );
    fireEvent.click(screen.getByRole('button', { name: /Remove all copies/i }));
    expect(onRemoveAll).not.toHaveBeenCalled();
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /^Remove$/i }));
    expect(onRemoveAll).toHaveBeenCalled();
  });

  it('lists incident edges grouped by family with a swatch and count', () => {
    const edges: GraphEdge[] = [
      makeEdge(),
      {
        source: 'frantic', target: 'bloodgift',
        dominantFamily: 'card-selection', totalEdgeCount: 1, weight: 1,
        familyBreakdown: [{ familyId: 'card-selection', count: 1, score: 1 }],
      },
    ];
    render(
      <SelectionDrawer node={makeNode('candidate')} incidentEdges={edges}
        deckCount={0} onAdd={vi.fn()} onRemoveOne={vi.fn()} onRemoveAll={vi.fn()} onClose={vi.fn()} />,
    );
    expect(screen.getByText(/Connects to 2 cards in your deck/i)).toBeInTheDocument();
    expect(screen.getByText(/Lifegain/)).toBeInTheDocument();
    expect(screen.getByText(/Card Selection/)).toBeInTheDocument();
  });

  it('closes on Escape', () => {
    const onClose = vi.fn();
    render(
      <SelectionDrawer node={makeNode('candidate')} incidentEdges={[makeEdge()]}
        deckCount={0} onAdd={vi.fn()} onRemoveOne={vi.fn()} onRemoveAll={vi.fn()} onClose={onClose} />,
    );
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(onClose).toHaveBeenCalled();
  });
});
