import { useEffect, useMemo, useRef, useState } from 'react';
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

  const gridWrapperRef = useRef<HTMLDivElement | null>(null);
  const [gridSize, setGridSize] = useState({ width: 800, height: 600 });
  const [hoveredCard, setHoveredCard] = useState<Card | null>(null);

  // Clear hover whenever the drawer state changes so a lingering preview can't
  // sit on top of a freshly-opened drawer.
  useEffect(() => { setHoveredCard(null); }, [focused]);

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
    <div className="flex h-[calc(100vh-49px)]">
      <div className="w-[240px] shrink-0">
        <FilterPanel value={filter} onChange={setFilter} cards={cards} tagCatalog={tagCatalog} />
      </div>
      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex items-center gap-3 px-4 py-2 text-sm text-neutral-400">
          <span>{filtered.length} cards</span>
          <ActiveTagFilter tagIds={urlTags} onRemove={removeUrlTag} />
        </div>
        <div ref={gridWrapperRef} className="min-h-0 flex-1">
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
        <div className="w-[420px] shrink-0">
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
