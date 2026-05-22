import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import FilterPanel from '../components/FilterPanel';
import CardGrid from '../components/CardGrid';
import CardDetailDrawer from '../components/CardDetailDrawer';
import DeckPanel from '../components/DeckPanel';
import { applyFilter, type Filter } from '../lib/filter';
import { useGraphStore } from '../stores/graphStore';

export default function DeckPage() {
  const cardsMap = useGraphStore((s) => s.cards);
  const cards = useMemo(() => Array.from(cardsMap.values()), [cardsMap]);
  const [filter, setFilter] = useState<Filter>({});
  const [searchParams, setSearchParams] = useSearchParams();
  const focusedId = searchParams.get('card');
  const focused = focusedId ? cardsMap.get(focusedId) ?? null : null;

  const setFocusedId = (id: string | null) => {
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      if (id) next.set('card', id);
      else next.delete('card');
      return next;
    });
  };

  const filtered = useMemo(() => applyFilter(cards, filter), [cards, filter]);

  return (
    <div className="grid grid-cols-[240px_1fr_360px] h-[calc(100vh-49px)]">
      <FilterPanel value={filter} onChange={setFilter} />
      <div className="relative overflow-hidden">
        <div className="px-4 py-2 text-sm text-neutral-400">{filtered.length} cards</div>
        <CardGrid
          cards={filtered}
          onCardClick={(c) => setFocusedId(c.oracleId)}
          width={typeof window !== 'undefined' ? window.innerWidth - 240 - 360 : 800}
          height={typeof window !== 'undefined' ? window.innerHeight - 90 : 600}
        />
        {focused && (
          <CardDetailDrawer
            card={focused}
            onFocusCard={setFocusedId}
            onClose={() => setFocusedId(null)}
          />
        )}
      </div>
      <div className="overflow-y-auto border-l border-neutral-800">
        <DeckPanel onCardClick={setFocusedId} />
      </div>
    </div>
  );
}
