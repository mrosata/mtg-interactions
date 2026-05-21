import { useMemo, useState } from 'react';
import { useGraphStore } from '../stores/graphStore';
import { useDeckStore } from '../stores/deckStore';
import { deckLegality } from '../lib/legality';
import ManaCurve from './ManaCurve';
import ManaCost from './ManaCost';
import { deckToText } from '../lib/deckExport';

const TYPE_ORDER = ['Creature', 'Planeswalker', 'Instant', 'Sorcery', 'Artifact', 'Enchantment', 'Battle', 'Land'];

type Props = {
  onCardClick?: (oracleId: string) => void;
};

export default function DeckPanel({ onCardClick }: Props = {}) {
  const cards = useGraphStore((s) => s.cards);
  const deck = useDeckStore((s) =>
    s.activeDeckId ? s.decks.find((d) => d.id === s.activeDeckId) ?? null : null,
  );
  const renameDeck = useDeckStore((s) => s.renameDeck);

  const [editingName, setEditingName] = useState(false);
  const [nameDraft, setNameDraft] = useState('');
  const [hover, setHover] = useState<{ url: string; x: number; y: number } | null>(null);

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
    const out: Record<string, { oracleId: string; count: number; name: string }[]> = {};
    if (!deck) return out;
    for (const entry of deck.cards) {
      const card = cards.get(entry.oracleId);
      if (!card) {
        (out['Unknown'] ||= []).push({ oracleId: entry.oracleId, count: entry.count, name: entry.oracleId });
        continue;
      }
      const primary = TYPE_ORDER.find((t) => card.types.includes(t)) ?? 'Other';
      (out[primary] ||= []).push({ oracleId: entry.oracleId, count: entry.count, name: card.name });
    }
    return out;
  }, [deck, cards]);

  const curve = useMemo(() => {
    const buckets = new Array(8).fill(0);
    if (!deck) return buckets;
    for (const entry of deck.cards) {
      const card = cards.get(entry.oracleId);
      if (!card || card.types.includes('Land')) continue;
      const idx = Math.min(7, card.cmc);
      buckets[idx] += entry.count;
    }
    return buckets;
  }, [deck, cards]);

  const total = deck?.cards.reduce((s, c) => s + c.count, 0) ?? 0;
  const warnings = deck ? deckLegality(deck, cards) : [];

  if (!deck) {
    return <div className="p-4 text-neutral-400">No active deck. Create or select one from Decks.</div>;
  }

  return (
    <div className="space-y-4 p-4">
      <div>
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
            className="cursor-pointer text-lg font-semibold hover:underline"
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
      <ManaCurve countsByCmc={curve} max={Math.max(...curve)} />
      {warnings.length > 0 && (
        <ul className="space-y-1">
          {warnings.map((w, i) => (
            <li key={i} className="text-xs text-amber-300">{w.message}</li>
          ))}
        </ul>
      )}
      <div className="space-y-3">
        {TYPE_ORDER.concat('Unknown').filter((t) => grouped[t]?.length).map((t) => (
          <div key={t}>
            <h3 className="text-xs uppercase tracking-wide text-neutral-400">
              {t === 'Creature' ? 'Creatures' : t === 'Instant' ? 'Instants' : t === 'Sorcery' ? 'Sorceries' : t === 'Land' ? 'Lands' : `${t}s`}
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
  );
}
