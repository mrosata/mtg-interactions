import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import FilterPanel from '../components/FilterPanel';
import CardGrid from '../components/CardGrid';
import { applyFilter, type Filter } from '../lib/filter';
import { useGraphStore } from '../stores/graphStore';
import CardDetailDrawer from '../components/CardDetailDrawer';
import ActiveTagFilter from '../components/ActiveTagFilter';
import HoverCardPreview from '../components/HoverCardPreview';
import { useCardNav } from '../lib/useCardNav';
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

  const writeCardParam = useCallback((id: string | null) => {
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      if (id) next.set('card', id);
      else next.delete('card');
      return next;
    });
  }, [setSearchParams]);

  const cardNav = useCardNav(writeCardParam);

  const setUrlTags = useCallback((tags: string[]) => {
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      next.delete('tag');
      for (const t of tags) next.append('tag', t);
      return next;
    });
  }, [setSearchParams]);

  const removeUrlTag = useCallback((tagId: string) => {
    setUrlTags(urlTags.filter((t) => t !== tagId));
  }, [urlTags, setUrlTags]);

  // URL tags are the single source of truth for tag selection. The FilterPanel
  // sees them in `value.tags` so its checkboxes reflect the URL, and when it
  // emits a change we split the result: tags route through the URL, everything
  // else lives in local state.
  const filterForPanel: Filter = useMemo(
    () => ({ ...filter, tags: urlTags }),
    [filter, urlTags],
  );

  const handleFilterChange = useCallback((next: Filter) => {
    const nextTags = next.tags ?? [];
    const same =
      nextTags.length === urlTags.length &&
      nextTags.every((t, i) => t === urlTags[i]);
    if (!same) setUrlTags(nextTags);
    const { tags: _omit, ...rest } = next;
    setFilter(rest);
  }, [urlTags, setUrlTags]);

  const filtered = useMemo(() => applyFilter(cards, filterForPanel), [cards, filterForPanel]);

  if (status === 'loading') return <div className="p-8 text-neutral-400">Loading card data…</div>;
  if (status === 'error') return <div className="p-8 text-red-400">Failed to load card data.</div>;

  return (
    <div className="flex h-full min-h-0">
      <aside className="flex h-full w-[260px] shrink-0 flex-col border-r border-neutral-800 bg-[#0c0c0c]">
        <FilterPanel value={filterForPanel} onChange={handleFilterChange} cards={cards} tagCatalog={tagCatalog} />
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
            onCardClick={(c) => cardNav.push(c.oracleId)}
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
            onFocusCard={cardNav.push}
            onBack={cardNav.back}
            onForward={cardNav.forward}
            canBack={cardNav.canBack}
            canForward={cardNav.canForward}
          />
        </div>
      )}
      {hoveredCard && hoveredCard.imageUrl && (
        // When the drawer is open, hide the hover preview below 1140px — the
        // 260px filter aside + 440px preview + 420px drawer + ~20px gap simply
        // don't fit, and the preview ends up covering the filter or spilling
        // off-screen. With the drawer closed there's always room.
        <HoverCardPreview
          mode="anchored"
          url={hoveredCard.imageUrl}
          width={440}
          anchorRight={focused ? 440 : 16}
          hideBelowPx={focused ? 1140 : undefined}
        />
      )}
    </div>
  );
}
