import { useMemo, useState } from 'react';
import FilterPanel from '../components/FilterPanel';
import CardGrid from '../components/CardGrid';
import { applyFilter, type Filter } from '../lib/filter';
import { useGraphStore } from '../stores/graphStore';
import type { Card } from '@shared/types';
import CardDetailDrawer from '../components/CardDetailDrawer';

export default function BrowserPage() {
  const status = useGraphStore((s) => s.status);
  const cards = useGraphStore((s) => Array.from(s.cards.values()));
  const [filter, setFilter] = useState<Filter>({});
  const [focused, setFocused] = useState<Card | null>(null);

  const filtered = useMemo(() => applyFilter(cards, filter), [cards, filter]);

  if (status === 'loading') return <div className="p-8 text-neutral-400">Loading card data…</div>;
  if (status === 'error') return <div className="p-8 text-red-400">Failed to load card data.</div>;

  return (
    <div className="grid grid-cols-[240px_1fr] h-[calc(100vh-49px)]">
      <FilterPanel value={filter} onChange={setFilter} />
      <div className="relative">
        <div className="px-4 py-2 text-sm text-neutral-400">{filtered.length} cards</div>
        <CardGrid
          cards={filtered}
          onCardClick={setFocused}
          width={typeof window !== 'undefined' ? window.innerWidth - 240 : 1000}
          height={typeof window !== 'undefined' ? window.innerHeight - 90 : 600}
        />
        {focused && <CardDetailDrawer card={focused} onClose={() => setFocused(null)} />}
      </div>
    </div>
  );
}
