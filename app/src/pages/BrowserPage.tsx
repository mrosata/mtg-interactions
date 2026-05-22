import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import FilterPanel from '../components/FilterPanel';
import CardGrid from '../components/CardGrid';
import { applyFilter, type Filter } from '../lib/filter';
import { useGraphStore } from '../stores/graphStore';
import CardDetailDrawer from '../components/CardDetailDrawer';
import ActiveTagFilter from '../components/ActiveTagFilter';
import type { Card } from '@shared/types';

export default function BrowserPage() {
  const status = useGraphStore((s) => s.status);
  const cardsMap = useGraphStore((s) => s.cards);
  const tagCatalog = useGraphStore((s) => s.tagCatalog);
  const cards = useMemo(() => Array.from(cardsMap.values()), [cardsMap]);
  const [filter, setFilter] = useState<Filter>({});
  const [searchParams, setSearchParams] = useSearchParams();
  const focusedId = searchParams.get('card');
  const focused = focusedId ? cardsMap.get(focusedId) ?? null : null;
  const urlTags = useMemo(() => searchParams.getAll('tag'), [searchParams]);

  const [gridSize, setGridSize] = useState({ width: 0, height: 0 });
  const [hoveredCard, setHoveredCard] = useState<Card | null>(null);
  const resizeObserverRef = useRef<ResizeObserver | null>(null);

  // Clear hover whenever the drawer state changes so a lingering preview can't
  // sit on top of a freshly-opened drawer.
  useEffect(() => { setHoveredCard(null); }, [focused]);

  const gridWrapperRef = useCallback((el: HTMLDivElement | null) => {
    resizeObserverRef.current?.disconnect();
    resizeObserverRef.current = null;
    if (!el) return;
    const measure = () => {
      const rect = el.getBoundingClientRect();
      setGridSize({ width: rect.width, height: rect.height });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    resizeObserverRef.current = ro;
  }, []);

  useEffect(() => () => resizeObserverRef.current?.disconnect(), []);

  const setFocusedId = (id: string | null) => {
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        if (id) next.set('card', id);
        else next.delete('card');
        return next;
      },
    );
  };

  const removeUrlTag = (tagId: string) => {
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      const remaining = next.getAll('tag').filter((t) => t !== tagId);
      next.delete('tag');
      for (const t of remaining) next.append('tag', t);
      return next;
    });
  };

  const effectiveFilter: Filter = useMemo(
    () => (urlTags.length ? { ...filter, tags: [...(filter.tags ?? []), ...urlTags] } : filter),
    [filter, urlTags],
  );

  const filtered = useMemo(() => applyFilter(cards, effectiveFilter), [cards, effectiveFilter]);

  if (status === 'loading') return <div className="p-8 text-neutral-400">Loading card data…</div>;
  if (status === 'error') return <div className="p-8 text-red-400">Failed to load card data.</div>;

  return (
    <div className="flex h-full min-h-0">
      <aside className="flex h-full w-[260px] shrink-0 flex-col border-r border-neutral-800 bg-[#0c0c0c]">
        <FilterPanel value={filter} onChange={setFilter} cards={cards} tagCatalog={tagCatalog} />
      </aside>
      <div className="flex min-h-0 min-w-0 flex-1 flex-col">
        <div className="flex shrink-0 items-center gap-3 border-b border-neutral-900 px-5 py-2.5 text-xs uppercase tracking-[0.14em] text-neutral-500">
          <span className="font-mono text-neutral-300">{filtered.length.toLocaleString()}</span>
          <span>cards</span>
          <ActiveTagFilter tagIds={urlTags} onRemove={removeUrlTag} />
        </div>
        <div ref={gridWrapperRef} className="min-h-0 min-w-0 flex-1 overflow-hidden">
          <CardGrid
            cards={filtered}
            onCardClick={(c) => setFocusedId(c.oracleId)}
            onHoverCard={setHoveredCard}
            width={gridSize.width}
            height={gridSize.height}
          />
        </div>
      </div>
      {focused && (
        <div className="h-full w-[420px] shrink-0 border-l border-neutral-800">
          <CardDetailDrawer
            card={focused}
            onFocusCard={setFocusedId}
            onClose={() => setFocusedId(null)}
          />
        </div>
      )}
      {hoveredCard && (
        <img
          src={hoveredCard.imageUrl}
          alt=""
          className="pointer-events-none fixed top-1/2 z-40 w-[440px] -translate-y-1/2 rounded shadow-2xl"
          style={focused ? { right: 440 } : { right: 16 }}
        />
      )}
    </div>
  );
}
