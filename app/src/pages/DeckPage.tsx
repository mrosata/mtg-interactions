import { useMemo, useState } from 'react';
import FilterPanel from '../components/FilterPanel';
import CardGrid from '../components/CardGrid';
import CardDetailDrawer from '../components/CardDetailDrawer';
import DeckPanel from '../components/DeckPanel';
import { applyFilter, type Filter } from '../lib/filter';
import { useGraphStore } from '../stores/graphStore';
import type { Card } from '@shared/types';

export default function DeckPage() {
  const cards = useGraphStore((s) => Array.from(s.cards.values()));
  const [filter, setFilter] = useState<Filter>({});
  const [focused, setFocused] = useState<Card | null>(null);

  const filtered = useMemo(() => applyFilter(cards, filter), [cards, filter]);

  return (
    <div className="grid grid-cols-[240px_1fr_360px] h-[calc(100vh-49px)]">
      <FilterPanel value={filter} onChange={setFilter} />
      <div className="relative overflow-hidden">
        <div className="px-4 py-2 text-sm text-neutral-400">{filtered.length} cards</div>
        <CardGrid
          cards={filtered}
          onCardClick={setFocused}
          width={typeof window !== 'undefined' ? window.innerWidth - 240 - 360 : 800}
          height={typeof window !== 'undefined' ? window.innerHeight - 90 : 600}
        />
        {focused && <CardDetailDrawer card={focused} onClose={() => setFocused(null)} />}
      </div>
      <div className="overflow-y-auto border-l border-neutral-800">
        <DeckPanel />
      </div>
    </div>
  );
}
