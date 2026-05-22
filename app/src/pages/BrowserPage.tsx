import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import FilterPanel from '../components/FilterPanel';
import CardGrid from '../components/CardGrid';
import { applyFilter, type Filter } from '../lib/filter';
import { useGraphStore } from '../stores/graphStore';
import CardDetailDrawer from '../components/CardDetailDrawer';
import ActiveTagFilter from '../components/ActiveTagFilter';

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

  const setFocusedId = (id: string | null) => {
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        if (id) next.set('card', id);
        else next.delete('card');
        return next;
      },
      // Default push semantics — every card change adds a history entry so back/forward navigates them.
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

  // URL-driven tag filter is layered on top of the local FilterPanel filter at apply time.
  const effectiveFilter: Filter = useMemo(
    () => (urlTags.length ? { ...filter, tags: [...(filter.tags ?? []), ...urlTags] } : filter),
    [filter, urlTags],
  );

  const filtered = useMemo(() => applyFilter(cards, effectiveFilter), [cards, effectiveFilter]);

  if (status === 'loading') return <div className="p-8 text-neutral-400">Loading card data…</div>;
  if (status === 'error') return <div className="p-8 text-red-400">Failed to load card data.</div>;

  return (
    <div className="grid grid-cols-[240px_1fr] h-[calc(100vh-49px)]">
      <FilterPanel value={filter} onChange={setFilter} cards={cards} tagCatalog={tagCatalog} />
      <div className="relative">
        <div className="flex items-center gap-3 px-4 py-2 text-sm text-neutral-400">
          <span>{filtered.length} cards</span>
          <ActiveTagFilter tagIds={urlTags} onRemove={removeUrlTag} />
        </div>
        <CardGrid
          cards={filtered}
          onCardClick={(c) => setFocusedId(c.oracleId)}
          width={typeof window !== 'undefined' ? window.innerWidth - 240 : 1000}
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
    </div>
  );
}
