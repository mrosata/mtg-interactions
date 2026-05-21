import { useMemo } from 'react';
import { useGraphStore } from '../stores/graphStore';
import { useDeckStore } from '../stores/deckStore';
import { deckLegality } from '../lib/legality';
import ManaCurve from './ManaCurve';
import { deckToText } from '../lib/deckExport';

const TYPE_ORDER = ['Creature', 'Planeswalker', 'Instant', 'Sorcery', 'Artifact', 'Enchantment', 'Battle', 'Land'];

export default function DeckPanel() {
  const cards = useGraphStore((s) => s.cards);
  const deck = useDeckStore((s) =>
    s.activeDeckId ? s.decks.find((d) => d.id === s.activeDeckId) ?? null : null,
  );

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
        <h2 className="text-lg font-semibold">{deck.name}</h2>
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
                <li key={e.oracleId} className="flex justify-between text-sm">
                  <span>{e.count} {e.name}</span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}
