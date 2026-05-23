import { useState } from 'react';
import BrowserShell from '../components/BrowserShell';
import DeckPanel from '../components/DeckPanel';
import type { Filter } from '../lib/filter';

export default function DeckPage() {
  const [filter, setFilter] = useState<Filter>({});

  return (
    <BrowserShell
      filter={filter}
      onFilterChange={setFilter}
      rightRail={({ onCardClick }) => <DeckPanel onCardClick={onCardClick} />}
    />
  );
}
