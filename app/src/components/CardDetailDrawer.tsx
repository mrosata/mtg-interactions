import { useState, useEffect } from 'react';
import type { Card } from '@shared/types';
import { useGraphStore } from '../stores/graphStore';
import { useDeckStore } from '../stores/deckStore';
import TagChip from './TagChip';
import InteractionsPanel from './InteractionsPanel';
import AddToDeckButton from './AddToDeckButton';

type Props = {
  card: Card;
  onClose: () => void;
};

export default function CardDetailDrawer({ card: initial, onClose }: Props) {
  const cards = useGraphStore((s) => s.cards);
  const tagCatalog = useGraphStore((s) => s.tagCatalog);
  const [focused, setFocused] = useState<Card>(initial);

  useEffect(() => {
    setFocused(initial);
  }, [initial.oracleId]);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [onClose]);

  const inDeckCount = useDeckStore((s) => {
    if (!s.activeDeckId) return 0;
    const d = s.decks.find((deck) => deck.id === s.activeDeckId);
    return d?.cards.find((c) => c.oracleId === focused.oracleId)?.count ?? 0;
  });

  return (
    <aside className="fixed right-0 top-12 h-[calc(100vh-49px)] w-[420px] overflow-y-auto border-l border-neutral-800 bg-neutral-950 p-4">
      <button onClick={onClose} className="text-sm text-neutral-400 hover:text-white">Close</button>
      <img src={focused.imageUrl} alt={focused.name} className="mt-2 w-full rounded" />
      <h2 className="mt-3 text-lg font-semibold">{focused.name}</h2>
      <p className="text-xs text-neutral-400">{focused.typeLine}</p>
      <div className="mt-2 flex items-center gap-3">
        <AddToDeckButton oracleId={focused.oracleId} />
        {inDeckCount > 0 && (
          <span className="text-xs text-amber-400">{inDeckCount} in deck</span>
        )}
      </div>
      <p className="mt-2 whitespace-pre-wrap text-sm">{focused.oracleText}</p>
      <div className="mt-3 flex flex-wrap gap-1">
        {focused.tags.map((t, i) => (
          <TagChip key={`${t.tagId}-${i}`} tag={t} def={tagCatalog.get(t.tagId)} />
        ))}
      </div>
      <InteractionsPanel
        oracleId={focused.oracleId}
        onFocusCard={(id) => {
          const next = cards.get(id);
          if (next) setFocused(next);
        }}
      />
    </aside>
  );
}
