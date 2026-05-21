// app/src/components/InteractionsPanel.tsx
import { useMemo, useState } from 'react';
import { useGraphStore } from '../stores/graphStore';
import { useDeckStore } from '../stores/deckStore';
import { getNeighbors } from '../lib/traversal';
import { applyFilter, type Filter } from '../lib/filter';
import type { Color } from '@shared/types';

const COLORS: Color[] = ['W', 'U', 'B', 'R', 'G'];

type Props = {
  oracleId: string;
  onFocusCard: (oracleId: string) => void;
};

export default function InteractionsPanel({ oracleId, onFocusCard }: Props) {
  const cards = useGraphStore((s) => s.cards);
  const outbound = useGraphStore((s) => s.edges);
  const inbound = useGraphStore((s) => s.edgesInbound);
  const tagCatalog = useGraphStore((s) => s.tagCatalog);

  const activeDeck = useDeckStore((s) =>
    s.activeDeckId ? s.decks.find((d) => d.id === s.activeDeckId) ?? null : null,
  );

  function countInDeck(id: string): number {
    return activeDeck?.cards.find((c) => c.oracleId === id)?.count ?? 0;
  }

  const [filter, setFilter] = useState<Filter>({});

  const neighbors = useMemo(() => getNeighbors(oracleId, outbound, inbound), [oracleId, outbound, inbound]);
  const filtered = useMemo(() => {
    const neighborCards = neighbors
      .map((n) => cards.get(n.oracleId))
      .filter((c): c is NonNullable<typeof c> => !!c);
    const matching = new Set(applyFilter(neighborCards, filter).map((c) => c.oracleId));
    return neighbors.filter((n) => matching.has(n.oracleId));
  }, [neighbors, cards, filter]);

  return (
    <div className="mt-4 border-t border-neutral-800 pt-3">
      <div className="mb-2 flex items-center justify-between">
        <h3 className="text-sm font-semibold uppercase tracking-wide text-neutral-400">
          Interactions ({filtered.length})
        </h3>
      </div>
      <div className="mb-2 flex flex-wrap gap-1">
        {COLORS.map((c) => (
          <button
            key={c}
            onClick={() =>
              setFilter({
                ...filter,
                colors: filter.colors?.includes(c)
                  ? filter.colors.filter((x) => x !== c)
                  : [...(filter.colors ?? []), c],
              })
            }
            className={`h-6 w-6 rounded border text-xs ${filter.colors?.includes(c) ? 'bg-amber-500 text-black' : 'border-neutral-700'}`}
          >
            {c}
          </button>
        ))}
        <input
          type="number"
          placeholder="CMC ≤"
          min={0}
          value={filter.cmcMax ?? ''}
          onChange={(e) =>
            setFilter({ ...filter, cmcMax: e.target.value === '' ? undefined : Number(e.target.value) })
          }
          className="w-16 bg-neutral-900 px-1 text-sm"
        />
      </div>
      <ul className="space-y-1">
        {filtered.map((n) => {
          const card = cards.get(n.oracleId)!;
          return (
            <li key={n.oracleId}>
              <button
                onClick={() => onFocusCard(n.oracleId)}
                className="flex w-full items-center gap-2 rounded p-1 text-left hover:bg-neutral-900"
              >
                <img src={card.imageUrl} alt="" className="h-12 w-9 rounded object-contain" />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <div className="truncate text-sm">{card.name}</div>
                    {countInDeck(n.oracleId) > 0 && (
                      <span className="shrink-0 rounded bg-amber-900 px-1.5 py-0.5 text-[10px] font-semibold text-amber-200">
                        ×{countInDeck(n.oracleId)}
                      </span>
                    )}
                  </div>
                  <div className="truncate text-xs text-neutral-400">
                    {n.reasons.map((r, i) => {
                      const src = tagCatalog.get(r.sourceTagId)?.label ?? r.sourceTagId;
                      const tgt = tagCatalog.get(r.targetTagId)?.label ?? r.targetTagId;
                      const arrow = r.direction === 'outbound' ? '→' : '←';
                      return (
                        <span key={i}>
                          {i > 0 && '; '}
                          {src} {arrow} {tgt}
                        </span>
                      );
                    })}
                  </div>
                </div>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
