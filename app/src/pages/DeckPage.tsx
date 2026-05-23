import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import FilterPanel from '../components/FilterPanel';
import CardGrid from '../components/CardGrid';
import CardDetailDrawer from '../components/CardDetailDrawer';
import DeckPanel from '../components/DeckPanel';
import { applyFilter, type Filter } from '../lib/filter';
import { useGraphStore } from '../stores/graphStore';
import { useCardNav } from '../lib/useCardNav';

export default function DeckPage() {
  const cardsMap = useGraphStore((s) => s.cards);
  const tagCatalog = useGraphStore((s) => s.tagCatalog);
  const cards = useMemo(() => Array.from(cardsMap.values()), [cardsMap]);
  const [filter, setFilter] = useState<Filter>({});
  const [searchParams, setSearchParams] = useSearchParams();
  const focusedId = searchParams.get('card');
  const focused = focusedId ? cardsMap.get(focusedId) ?? null : null;

  const [gridSize, setGridSize] = useState({ width: 0, height: 0 });
  const gridWrapperRef = useRef<HTMLDivElement | null>(null);
  const deckRailRef = useRef<HTMLDivElement | null>(null);

  const measureGrid = useCallback(() => {
    const el = gridWrapperRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    setGridSize({ width: rect.width, height: rect.height });
  }, []);

  useEffect(() => {
    const el = gridWrapperRef.current;
    if (!el) return;
    measureGrid();
    const ro = new ResizeObserver(measureGrid);
    ro.observe(el);
    return () => ro.disconnect();
  }, [measureGrid]);

  // CSS-transition-driven sibling width changes (the deck rail collapsing) don't
  // always reliably propagate to the grid wrapper's ResizeObserver. Re-measure once
  // the rail's width transition completes so the grid reflows without a stale column.
  useEffect(() => {
    const el = deckRailRef.current;
    if (!el) return;
    const handler = (e: TransitionEvent) => {
      if (e.propertyName === 'width') measureGrid();
    };
    el.addEventListener('transitionend', handler);
    return () => el.removeEventListener('transitionend', handler);
  }, [measureGrid]);

  const writeCardParam = useCallback((id: string | null) => {
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      if (id) next.set('card', id);
      else next.delete('card');
      return next;
    });
  }, [setSearchParams]);

  const cardNav = useCardNav(writeCardParam);

  const filtered = useMemo(() => applyFilter(cards, filter), [cards, filter]);

  return (
    <div className="flex h-full min-h-0">
      <aside className="flex h-full w-[260px] shrink-0 flex-col border-r border-neutral-800 bg-[#0c0c0c]">
        <FilterPanel value={filter} onChange={setFilter} cards={cards} tagCatalog={tagCatalog} />
      </aside>
      <div className="flex min-h-0 min-w-0 flex-1 flex-col">
        <div className="flex shrink-0 items-center gap-3 border-b border-neutral-900 px-5 py-2.5 text-xs uppercase tracking-[0.14em] text-neutral-500">
          <span className="font-mono text-neutral-300">{filtered.length.toLocaleString()}</span>
          <span>cards</span>
        </div>
        <div ref={gridWrapperRef} className="min-h-0 min-w-0 flex-1 overflow-hidden">
          <CardGrid
            cards={filtered}
            onCardClick={(c) => cardNav.push(c.oracleId)}
            width={gridSize.width}
            height={gridSize.height}
          />
        </div>
      </div>
      {focused && (
        <div className="h-full w-[420px] shrink-0 border-l border-neutral-800">
          <CardDetailDrawer
            card={focused}
            onFocusCard={cardNav.push}
            onBack={cardNav.back}
            onForward={cardNav.forward}
            canBack={cardNav.canBack}
            canForward={cardNav.canForward}
          />
        </div>
      )}
      <div ref={deckRailRef} className="scrollbar-slim h-full shrink-0 overflow-y-auto border-l border-neutral-800">
        <DeckPanel onCardClick={cardNav.push} />
      </div>
    </div>
  );
}
