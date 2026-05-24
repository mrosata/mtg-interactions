import { useEffect, useMemo, useState } from 'react';
import type { GraphNode, GraphEdge } from '../../lib/deckGraph';
import { FAMILIES, type FamilyId } from '../../lib/tagFamilies';
import ManaCost from '../ManaCost';
import ConfirmModal from '../ConfirmModal';

const FAMILY_DEFS = new Map(FAMILIES.map((f) => [f.id, f]));

type Props = {
  node: GraphNode;
  incidentEdges: GraphEdge[];
  deckCount: number;
  onAdd: () => void;
  onRemoveOne: () => void;
  onRemoveAll: () => void;
  onClose: () => void;
};

export default function SelectionDrawer({
  node, incidentEdges, deckCount, onAdd, onRemoveOne, onRemoveAll, onClose,
}: Props) {
  const [confirmingRemoveAll, setConfirmingRemoveAll] = useState(false);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !confirmingRemoveAll) onClose();
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [onClose, confirmingRemoveAll]);

  const { neighborCount, byFamily } = useMemo(() => {
    const neighbors = new Set<string>();
    const fam = new Map<FamilyId, number>();
    for (const e of incidentEdges) {
      neighbors.add(e.source === node.id ? e.target : e.source);
      for (const b of e.familyBreakdown) {
        fam.set(b.familyId, (fam.get(b.familyId) ?? 0) + b.count);
      }
    }
    return { neighborCount: neighbors.size, byFamily: fam };
  }, [incidentEdges, node.id]);

  return (
    <aside className="h-full w-80 shrink-0 overflow-y-auto border-l border-neutral-800 bg-neutral-950 p-4">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-[10px] uppercase tracking-wider text-neutral-500">
            Selected · {node.cls === 'deck' ? 'in deck' : 'candidate'}
          </p>
          <h3 className="mt-0.5 text-base font-semibold text-neutral-100">{node.card.name}</h3>
        </div>
        <button
          type="button"
          aria-label="Close drawer"
          onClick={onClose}
          className="text-neutral-400 hover:text-neutral-100"
        >
          ×
        </button>
      </div>

      <div className="mt-2 flex items-center gap-2 text-xs text-neutral-400">
        <ManaCost cost={node.card.manaCost} />
        <span>· {node.card.typeLine}</span>
      </div>

      {node.card.imageUrl && (
        <img
          src={node.card.imageUrl}
          alt={node.card.name}
          className="mt-3 w-full rounded border border-neutral-800"
        />
      )}

      <div className="mt-3">
        <p className="text-xs text-neutral-400">Connects to {neighborCount} cards in your deck</p>
        <ul className="mt-1 space-y-0.5">
          {Array.from(byFamily.entries()).map(([famId, count]) => {
            const fd = FAMILY_DEFS.get(famId);
            if (!fd) return null;
            return (
              <li key={famId} className="flex items-center gap-2 text-xs text-neutral-300">
                <span className="inline-block h-1.5 w-1.5 rounded-full" style={{ background: fd.color }} />
                <span>{fd.label}</span>
                <span className="text-neutral-500">·{count}</span>
              </li>
            );
          })}
        </ul>
      </div>

      <div className="mt-4 space-y-2">
        {node.cls === 'candidate' && (
          <button
            type="button"
            onClick={onAdd}
            className="w-full rounded bg-amber-500 px-3 py-2 text-sm font-semibold text-black hover:bg-amber-400"
          >
            + Add to deck
          </button>
        )}
        {node.cls === 'deck' && (
          <>
            <button
              type="button"
              onClick={onRemoveOne}
              disabled={deckCount === 0}
              className="w-full rounded border border-neutral-700 px-3 py-2 text-sm text-neutral-200 hover:border-neutral-500 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Remove one copy ({deckCount} in deck)
            </button>
            {deckCount > 1 && (
              <button
                type="button"
                onClick={() => setConfirmingRemoveAll(true)}
                className="w-full rounded border border-red-900 px-3 py-2 text-sm text-red-300 hover:border-red-500"
              >
                Remove all copies
              </button>
            )}
          </>
        )}
      </div>

      {confirmingRemoveAll && (
        <ConfirmModal
          title="Remove all copies?"
          message={
            <>
              Remove all {deckCount} copies of <span className="font-semibold text-neutral-100">{node.card.name}</span>?
            </>
          }
          confirmLabel="Remove"
          destructive
          onConfirm={() => { setConfirmingRemoveAll(false); onRemoveAll(); }}
          onCancel={() => setConfirmingRemoveAll(false)}
        />
      )}
    </aside>
  );
}
