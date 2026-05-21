import type { Card } from '@shared/types';
import { useGraphStore } from '../stores/graphStore';
import TagChip from './TagChip';

type Props = {
  card: Card;
  onClose: () => void;
};

export default function CardDetailDrawer({ card, onClose }: Props) {
  const tagCatalog = useGraphStore((s) => s.tagCatalog);

  return (
    <aside className="fixed right-0 top-12 h-[calc(100vh-49px)] w-[420px] overflow-y-auto border-l border-neutral-800 bg-neutral-950 p-4">
      <button onClick={onClose} className="text-sm text-neutral-400 hover:text-white">Close</button>
      <img src={card.imageUrl} alt={card.name} className="mt-2 w-full rounded" />
      <h2 className="mt-3 text-lg font-semibold">{card.name}</h2>
      <p className="text-xs text-neutral-400">{card.typeLine}</p>
      <p className="mt-2 whitespace-pre-wrap text-sm">{card.oracleText}</p>
      <div className="mt-3 flex flex-wrap gap-1">
        {card.tags.map((t, i) => (
          <TagChip key={`${t.tagId}-${i}`} tag={t} def={tagCatalog.get(t.tagId)} />
        ))}
      </div>
      {/* Interactions panel goes here in Task 20 */}
    </aside>
  );
}
