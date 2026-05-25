import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import BrowserShell from '../components/BrowserShell';
import DeckPanel from '../components/DeckPanel';
import ImportSummary from '../components/ImportSummary';
import Toast from '../components/Toast';
import { useDeckStore } from '../stores/deckStore';
import { isDirty } from '../lib/deckDiff';
import type { Filter } from '../lib/filter';

export default function DeckPage() {
  const [filter, setFilter] = useState<Filter>({});

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      const isSave = (e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 's' && !e.shiftKey && !e.altKey;
      if (!isSave) return;
      const { activeDeckId, decks, saveDeck } = useDeckStore.getState();
      if (!activeDeckId) return; // no active deck → leave the event alone
      e.preventDefault();
      const active = decks.find((d) => d.id === activeDeckId);
      if (active && isDirty(active)) void saveDeck(activeDeckId);
    }
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, []);

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-end border-b border-neutral-800 bg-neutral-950 px-4 py-2">
        <div className="inline-flex overflow-hidden rounded border border-neutral-700 text-xs">
          <span className="bg-amber-900/40 px-2 py-1 font-semibold text-amber-200">List</span>
          <Link to="/deck/graph" className="px-2 py-1 text-neutral-300 hover:bg-neutral-900">Graph</Link>
        </div>
      </div>
      <ImportSummary />
      <div className="min-h-0 flex-1">
        <BrowserShell
          filter={filter}
          onFilterChange={setFilter}
          rightRail={({ onCardClick }) => <DeckPanel onCardClick={onCardClick} />}
        />
      </div>
      <Toast />
    </div>
  );
}
