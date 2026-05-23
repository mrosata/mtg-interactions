import { useMemo, useRef, useState } from 'react';
import { useGraphStore } from '../stores/graphStore';
import { useDeckStore } from '../stores/deckStore';
import { deckLegality } from '../lib/legality';
import { manaCurveBuckets, TYPE_ORDER, TYPE_PLURAL, type DeckType } from '../lib/deckStats';
import { useDeckPanelCollapsed } from '../lib/useDeckPanelCollapsed';
import ManaCurve from './ManaCurve';
import ManaCost from './ManaCost';
import DeckPanelCollapsed from './DeckPanelCollapsed';
import { deckToText } from '../lib/deckExport';

type Props = {
  onCardClick?: (oracleId: string) => void;
  onCollapsedChange?: (collapsed: boolean) => void;
};

export default function DeckPanel({ onCardClick, onCollapsedChange }: Props = {}) {
  const cards = useGraphStore((s) => s.cards);
  const deck = useDeckStore((s) =>
    s.activeDeckId ? s.decks.find((d) => d.id === s.activeDeckId) ?? null : null,
  );
  const renameDeck = useDeckStore((s) => s.renameDeck);
  const addCard = useDeckStore((s) => s.addCard);
  const removeCard = useDeckStore((s) => s.removeCard);

  const [collapsed, setCollapsedState] = useDeckPanelCollapsed();
  const setCollapsed = (value: boolean) => {
    setCollapsedState(value);
    onCollapsedChange?.(value);
  };
  const [editingName, setEditingName] = useState(false);
  const [nameDraft, setNameDraft] = useState('');
  const [hover, setHover] = useState<{ url: string; x: number; y: number } | null>(null);

  const sectionRefs = useRef<Partial<Record<DeckType, HTMLHeadingElement | null>>>({});

  const startEditingName = () => {
    if (!deck) return;
    setNameDraft(deck.name);
    setEditingName(true);
  };

  const commitName = async () => {
    if (deck && nameDraft.trim() && nameDraft !== deck.name) {
      await renameDeck(deck.id, nameDraft.trim());
    }
    setEditingName(false);
  };

  const grouped = useMemo(() => {
    const out: Partial<Record<DeckType | 'Unknown', { oracleId: string; count: number; name: string }[]>> = {};
    if (!deck) return out;
    for (const entry of deck.cards) {
      const card = cards.get(entry.oracleId);
      if (!card) {
        (out['Unknown'] ||= []).push({ oracleId: entry.oracleId, count: entry.count, name: entry.oracleId });
        continue;
      }
      const primary = TYPE_ORDER.find((t) => card.types.includes(t)) ?? null;
      const bucket: DeckType | 'Unknown' = primary ?? 'Unknown';
      (out[bucket] ||= []).push({ oracleId: entry.oracleId, count: entry.count, name: card.name });
    }
    return out;
  }, [deck, cards]);

  const curve = useMemo(
    () => (deck ? manaCurveBuckets(deck, cards) : new Array(8).fill(0)),
    [deck, cards],
  );

  const total = deck?.cards.reduce((s, c) => s + c.count, 0) ?? 0;
  const warnings = deck ? deckLegality(deck, cards) : [];

  const jumpToType = (type: DeckType) => {
    setCollapsed(false);
    queueMicrotask(() => {
      sectionRefs.current[type]?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  };

  const widthClass = collapsed ? 'w-[72px]' : 'w-[360px]';

  if (collapsed) {
    return (
      <div className={`h-full transition-[width] duration-200 ease-out ${widthClass}`}>
        <DeckPanelCollapsed onExpand={() => setCollapsed(false)} onJumpToType={jumpToType} />
      </div>
    );
  }

  if (!deck) {
    return (
      <div className={`h-full transition-[width] duration-200 ease-out ${widthClass}`}>
        <p className="p-4 text-neutral-400">No active deck. Create or select one from Decks.</p>
      </div>
    );
  }

  return (
    <div className={`h-full transition-[width] duration-200 ease-out ${widthClass}`}>
      <div className="space-y-4 p-4">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0 flex-1">
            {editingName ? (
              <input
                autoFocus
                value={nameDraft}
                onChange={(e) => setNameDraft(e.target.value)}
                onBlur={commitName}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') commitName();
                  if (e.key === 'Escape') setEditingName(false);
                }}
                className="w-full bg-neutral-900 px-1 text-lg font-semibold"
              />
            ) : (
              <h2
                onClick={startEditingName}
                className="cursor-pointer truncate text-lg font-semibold hover:underline"
                title="Click to rename"
              >
                {deck.name}
              </h2>
            )}
            <p className="text-xs text-neutral-400">{total} cards</p>
            <button
              onClick={() => navigator.clipboard.writeText(deckToText(deck, cards))}
              className="mt-1 text-xs text-amber-400 hover:underline"
            >
              Copy as text
            </button>
          </div>
          <button
            type="button"
            onClick={() => setCollapsed(true)}
            aria-label="Collapse deck panel"
            className="shrink-0 text-neutral-400 hover:text-neutral-100"
          >
            ◀
          </button>
        </div>
        <ManaCurve countsByCmc={curve} max={Math.max(...curve)} />
        {warnings.length > 0 && (
          <ul className="space-y-1">
            {warnings.map((w, i) => (
              <li key={i} className="text-xs text-amber-300">{w.message}</li>
            ))}
          </ul>
        )}
        <div className="space-y-3">
          {TYPE_ORDER.filter((t) => grouped[t]?.length).map((t) => (
            <div key={t}>
              <h3
                ref={(el) => { sectionRefs.current[t] = el; }}
                className="text-xs uppercase tracking-wide text-neutral-400"
              >
                {TYPE_PLURAL[t]}
              </h3>
              <ul className="mt-1 space-y-0.5">
                {(grouped[t] ?? []).map((e) => (
                  <li
                    key={e.oracleId}
                    onMouseEnter={(ev) => {
                      const card = cards.get(e.oracleId);
                      if (card?.imageUrl) setHover({ url: card.imageUrl, x: ev.clientX, y: ev.clientY });
                    }}
                    onMouseMove={(ev) => setHover((h) => (h ? { ...h, x: ev.clientX, y: ev.clientY } : null))}
                    onMouseLeave={() => setHover(null)}
                    className="group flex items-center gap-2 rounded px-1 py-0.5 text-sm hover:bg-neutral-900/50"
                  >
                    <CountControls
                      count={e.count}
                      onAdd={(qty) => addCard(e.oracleId, qty)}
                      onRemove={(qty) => removeCard(e.oracleId, qty)}
                    />
                    <button
                      type="button"
                      onClick={() => {
                        setHover(null);
                        onCardClick?.(e.oracleId);
                      }}
                      className={`flex min-w-0 flex-1 items-center gap-2 truncate text-left ${onCardClick ? 'cursor-pointer hover:text-amber-200' : 'cursor-default'}`}
                    >
                      <ManaCost cost={cards.get(e.oracleId)?.manaCost ?? null} />
                      <span className="truncate">{e.name}</span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ))}
          {grouped['Unknown']?.length ? (
            <div>
              <h3 className="text-xs uppercase tracking-wide text-neutral-400">Unknown</h3>
              <ul className="mt-1 space-y-0.5">
                {grouped['Unknown'].map((e) => (
                  <li key={e.oracleId} className="flex items-center gap-2 px-1 py-0.5 text-sm">
                    <CountControls
                      count={e.count}
                      onAdd={(qty) => addCard(e.oracleId, qty)}
                      onRemove={(qty) => removeCard(e.oracleId, qty)}
                    />
                    <span className="truncate text-neutral-400">{e.name}</span>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </div>
        {hover && (
          <img
            src={hover.url}
            alt=""
            className="pointer-events-none fixed z-50 w-60 rounded shadow-2xl"
            style={{
              left: Math.max(8, hover.x - 260),
              top: Math.max(8, Math.min(window.innerHeight - 340, hover.y - 100)),
            }}
          />
        )}
      </div>
    </div>
  );
}

type CountControlsProps = {
  count: number;
  onAdd: (qty: number) => void | Promise<void>;
  onRemove: (qty: number) => void | Promise<void>;
};

function CountControls({ count, onAdd, onRemove }: CountControlsProps) {
  const handleAdd = (e: React.MouseEvent) => {
    e.stopPropagation();
    onAdd(e.shiftKey ? 4 : 1);
  };
  const handleRemove = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (count === 0) return;
    onRemove(e.shiftKey ? Math.min(4, count) : 1);
  };
  return (
    <div
      role="group"
      aria-label="Adjust copies"
      onClick={(e) => e.stopPropagation()}
      className="inline-flex shrink-0 select-none overflow-hidden rounded border border-neutral-800 bg-neutral-950 transition group-hover:border-neutral-700"
    >
      <button
        type="button"
        onClick={handleRemove}
        disabled={count === 0}
        aria-label="Remove one copy"
        title="Click: remove 1 • Shift+Click: remove up to 4"
        className="flex h-6 w-6 items-center justify-center text-neutral-400 transition hover:bg-neutral-800 hover:text-neutral-100 focus:outline-none focus:ring-1 focus:ring-amber-400 disabled:cursor-not-allowed disabled:text-neutral-700 disabled:hover:bg-transparent"
      >
        <svg viewBox="0 0 16 16" width="10" height="10" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
          <path d="M3 8h10" />
        </svg>
      </button>
      <span
        className="flex h-6 min-w-[1.5rem] items-center justify-center border-x border-neutral-800 px-1 font-mono text-xs font-semibold text-neutral-200"
        aria-label={`${count} in deck`}
      >
        {count}
      </span>
      <button
        type="button"
        onClick={handleAdd}
        aria-label="Add one copy"
        title="Click: add 1 • Shift+Click: add 4"
        className="flex h-6 w-6 items-center justify-center text-amber-300 transition hover:bg-amber-500/15 hover:text-amber-200 focus:outline-none focus:ring-1 focus:ring-amber-400"
      >
        <svg viewBox="0 0 16 16" width="10" height="10" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
          <path d="M8 3v10M3 8h10" />
        </svg>
      </button>
    </div>
  );
}
