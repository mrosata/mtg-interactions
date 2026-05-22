import { useEffect } from 'react';
import type { Card } from '@shared/types';
import { useGraphStore } from '../stores/graphStore';
import { useDeckStore } from '../stores/deckStore';
import TagChip from './TagChip';
import InteractionsPanel from './InteractionsPanel';
import AddToDeckButton from './AddToDeckButton';
import OracleText from './OracleText';
import { collapseParentChildChips } from './CardDetailDrawer.chip-collapse';

type Props = {
  card: Card;
  onFocusCard: (oracleId: string) => void;
  onClose: () => void;
};

export default function CardDetailDrawer({ card, onFocusCard, onClose }: Props) {
  const tagCatalog = useGraphStore((s) => s.tagCatalog);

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
    return d?.cards.find((c) => c.oracleId === card.oracleId)?.count ?? 0;
  });

  return (
    <aside className="h-full w-full overflow-y-auto border-l border-neutral-800 bg-neutral-950 p-4">
      <button onClick={onClose} className="text-sm text-neutral-400 hover:text-white">Close</button>
      <img src={card.imageUrl} alt={card.name} className="mt-2 w-full rounded" />
      <h2 className="mt-3 text-lg font-semibold">{card.name}</h2>
      <p className="text-xs text-neutral-400">{card.typeLine}</p>
      <div className="mt-2 flex items-center gap-3">
        <AddToDeckButton oracleId={card.oracleId} />
        {inDeckCount > 0 && (
          <span className="text-xs text-amber-400">{inDeckCount} in deck</span>
        )}
      </div>
      <p className="mt-2 whitespace-pre-wrap text-sm">
        <OracleText text={card.oracleText} />
      </p>
      <div className="mt-3 flex flex-wrap gap-1">
        {collapseParentChildChips(card.tags, tagCatalog).map((t, i) => (
          <TagChip key={`${t.tagId}-${i}`} tag={t} def={tagCatalog.get(t.tagId)} />
        ))}
      </div>
      <InteractionsPanel oracleId={card.oracleId} onFocusCard={onFocusCard} />
    </aside>
  );
}
