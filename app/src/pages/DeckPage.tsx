import { useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import FilterPanel from '../components/FilterPanel';
import CardGrid from '../components/CardGrid';
import CardDetailDrawer from '../components/CardDetailDrawer';
import DeckPanel from '../components/DeckPanel';
import { applyFilter, type Filter } from '../lib/filter';
import { useGraphStore } from '../stores/graphStore';

export default function DeckPage() {
  const cardsMap = useGraphStore((s) => s.cards);
  const tagCatalog = useGraphStore((s) => s.tagCatalog);
  const cards = useMemo(() => Array.from(cardsMap.values()), [cardsMap]);
  const [filter, setFilter] = useState<Filter>({});
  const [searchParams, setSearchParams] = useSearchParams();
  const focusedId = searchParams.get('card');
  const focused = focusedId ? cardsMap.get(focusedId) ?? null : null;

  const gridWrapperRef = useRef<HTMLDivElement | null>(null);
  const [gridSize, setGridSize] = useState({ width: 800, height: 600 });

  useEffect(() => {
    const el = gridWrapperRef.current;
    if (!el) return;
    const ro = new ResizeObserver((entries) => {
      const e = entries[0];
      if (!e) return;
      setGridSize({ width: e.contentRect.width, height: e.contentRect.height });
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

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
    <div className="flex h-[calc(100vh-49px)]">
      <div className="w-[240px] shrink-0">
        <FilterPanel value={filter} onChange={setFilter} cards={cards} tagCatalog={tagCatalog} />
      </div>
      <div className="flex min-w-0 flex-1 flex-col">
        <div className="px-4 py-2 text-sm text-neutral-400">{filtered.length} cards</div>
        <div ref={gridWrapperRef} className="min-h-0 flex-1">
          <CardGrid
            cards={filtered}
            onCardClick={(c) => setFocusedId(c.oracleId)}
            width={gridSize.width}
            height={gridSize.height}
          />
        </div>
      </div>
      {focused && (
        <div className="w-[420px] shrink-0">
          <CardDetailDrawer
            card={focused}
            onFocusCard={setFocusedId}
            onClose={() => setFocusedId(null)}
          />
        </div>
      )}
      <div className="w-[360px] shrink-0 overflow-y-auto border-l border-neutral-800">
        <DeckPanel onCardClick={setFocusedId} />
      </div>
    </div>
  );
}
