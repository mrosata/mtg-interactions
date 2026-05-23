import { useMemo, useRef, useState } from 'react';
import { useGraphStore } from '../stores/graphStore';
import { useDeckStore } from '../stores/deckStore';
import { deckLegality } from '../lib/legality';
import { manaCurveBuckets, TYPE_ORDER, type DeckType } from '../lib/deckStats';
import { useDeckPanelCollapsed } from '../lib/useDeckPanelCollapsed';
import ManaCurve from './ManaCurve';
import ManaCost from './ManaCost';
import DeckPanelCollapsed from './DeckPanelCollapsed';
import { deckToText } from '../lib/deckExport';

type Props = {
  onCardClick?: (oracleId: string) => void;
};

const TYPE_PLURAL: Record<DeckType, string> = {
  Creature: 'Creatures',
  Planeswalker: 'Planeswalkers',
  Instant: 'Instants',
  Sorcery: 'Sorceries',
  Artifact: 'Artifacts',
  Enchantment: 'Enchantments',
  Battle: 'Battles',
  Land: 'Lands',
};

export default function DeckPanel({ onCardClick }: Props = {}) {
  const cards = useGraphStore((s) => s.cards);
  const deck = useDeckStore((s) =>
    s.activeDeckId ? s.decks.find((d) => d.id === s.activeDeckId) ?? null : null,
  );
  const renameDeck = useDeckStore((s) => s.renameDeck);

  const [collapsed, setCollapsed] = useDeckPanelCollapsed();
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
      const primary = (TYPE_ORDER.find((t) => card.types.includes(t)) ?? null) as DeckType | null;
      const bucket = primary ?? 'Unknown';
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
        <div className="flex items-start justify-between p-4">
          <p className="text-neutral-400">No active deck. Create or select one from Decks.</p>
          <button
            type="button"
            onClick={() => setCollapsed(true)}
            aria-label="Collapse deck panel"
            className="text-neutral-400 hover:text-neutral-100"
          >
            ◀
          </button>
        </div>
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
              <ul>
                {(grouped[t] ?? []).map((e) => (
                  <li
                    key={e.oracleId}
                    onMouseEnter={(ev) => {
                      const card = cards.get(e.oracleId);
                      if (card?.imageUrl) setHover({ url: card.imageUrl, x: ev.clientX, y: ev.clientY });
                    }}
                    onMouseMove={(ev) => setHover((h) => (h ? { ...h, x: ev.clientX, y: ev.clientY } : null))}
                    onMouseLeave={() => setHover(null)}
                    onClick={() => {
                      setHover(null);
                      onCardClick?.(e.oracleId);
                    }}
                    className={`flex justify-between text-sm hover:bg-neutral-900/50 ${onCardClick ? 'cursor-pointer' : 'cursor-default'}`}
                  >
                    <span className="flex items-center gap-2">
                      <span>{e.count}</span>
                      <ManaCost cost={cards.get(e.oracleId)?.manaCost ?? null} />
                      <span>{e.name}</span>
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
          {grouped['Unknown']?.length ? (
            <div>
              <h3 className="text-xs uppercase tracking-wide text-neutral-400">Unknown</h3>
              <ul>
                {grouped['Unknown'].map((e) => (
                  <li key={e.oracleId} className="flex justify-between text-sm">
                    <span>{e.count} {e.name}</span>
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
