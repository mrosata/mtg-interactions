import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import FilterPanel from './FilterPanel';
import type { Card, TagDef } from '@shared/types';

function makeCard(over: Partial<Card> = {}): Card {
  return {
    oracleId: 'x', name: 'X', set: 't', printings: ['t'], collectorNumber: '1',
    manaCost: null, cmc: 0, colors: [], colorIdentity: [],
    typeLine: '', types: [], subtypes: [], supertypes: [],
    oracleText: '', keywords: [], power: null, toughness: null,
    rarity: 'common', imageUrl: '', tags: [], ...over,
  };
}

const catalog = new Map<string, TagDef>([
  ['effect.draw', { tagId: 'effect.draw', axis: 'effect', label: 'Draw cards', description: '', pairsWith: [] }],
  ['theme.tokens', { tagId: 'theme.tokens', axis: 'effect', label: 'Tokens matter', description: '', pairsWith: [], category: 'theme' }],
]);

describe('FilterPanel', () => {
  it('emits filter object when color toggled', () => {
    const onChange = vi.fn();
    render(<FilterPanel value={{}} onChange={onChange} cards={[]} tagCatalog={new Map()} />);
    fireEvent.click(screen.getByRole('button', { name: 'R' }));
    expect(onChange).toHaveBeenCalledWith(expect.objectContaining({ colors: ['R'] }));
  });

  it('emits filter object when text typed', () => {
    const onChange = vi.fn();
    render(<FilterPanel value={{}} onChange={onChange} cards={[]} tagCatalog={new Map()} />);
    fireEvent.change(screen.getByLabelText('Oracle text'), { target: { value: 'creature' } });
    expect(onChange).toHaveBeenCalledWith(expect.objectContaining({ text: 'creature' }));
  });

  it('renders an Interactions section', () => {
    render(<FilterPanel value={{}} onChange={() => {}} cards={[]} tagCatalog={catalog} />);
    expect(screen.getByText(/interactions/i)).toBeInTheDocument();
  });

  it('renders a Deck themes section', () => {
    render(<FilterPanel value={{}} onChange={() => {}} cards={[]} tagCatalog={catalog} />);
    expect(screen.getByText(/deck themes/i)).toBeInTheDocument();
  });

  it('toggles a tag selection via the Interactions section', () => {
    const onChange = vi.fn();
    render(<FilterPanel value={{}} onChange={onChange} cards={[]} tagCatalog={catalog} />);
    fireEvent.click(screen.getByLabelText('Draw cards'));
    expect(onChange).toHaveBeenCalledWith(expect.objectContaining({ tags: ['effect.draw'] }));
  });

  it('emits filter object when card name is typed', () => {
    const onChange = vi.fn();
    render(<FilterPanel value={{}} onChange={onChange} cards={[]} tagCatalog={new Map()} />);
    fireEvent.change(screen.getByLabelText('Card name'), { target: { value: 'bolt' } });
    expect(onChange).toHaveBeenCalledWith(expect.objectContaining({ name: 'bolt' }));
  });

  it('clears the name when the input is emptied', () => {
    const onChange = vi.fn();
    render(<FilterPanel value={{ name: 'bolt' }} onChange={onChange} cards={[]} tagCatalog={new Map()} />);
    fireEvent.change(screen.getByLabelText('Card name'), { target: { value: '' } });
    expect(onChange).toHaveBeenCalledWith(expect.objectContaining({ name: undefined }));
  });

  it('mutes a theme that would yield zero results given current filters', () => {
    const cards: Card[] = [
      makeCard({ oracleId: 'a', tags: [{ tagId: 'theme.tokens', axis: 'effect', evidence: '' }] }),
    ];
    render(
      <FilterPanel
        value={{ cmcMax: -1 }}
        onChange={() => {}}
        cards={cards}
        tagCatalog={catalog}
      />,
    );
    const tokens = screen.getByLabelText('Tokens matter').closest('label');
    expect(tokens!.getAttribute('aria-disabled')).toBe('true');
  });
});
