import { useMemo } from 'react';
import type { Filter } from '../lib/filter';
import { applyFilter } from '../lib/filter';
import type { Card, Color, TagDef } from '@shared/types';
import { STANDARD_SETS } from '@shared/sets';
import { useDeckStore } from '../stores/deckStore';
import { useGraphStore } from '../stores/graphStore';
import { deckThemes } from '../lib/deckThemes';
import TagFilterSection from './filters/TagFilterSection';

const COLORS: Color[] = ['W', 'U', 'B', 'R', 'G'];

type Props = {
  value: Filter;
  onChange: (next: Filter) => void;
  cards: Card[];
  tagCatalog: Map<string, TagDef>;
};

export default function FilterPanel({ value, onChange, cards, tagCatalog }: Props) {
  const activeDeck = useDeckStore((s) =>
    s.activeDeckId ? s.decks.find((d) => d.id === s.activeDeckId) ?? null : null,
  );
  const graphCards = useGraphStore((s) => s.cards);

  const toggleColor = (c: Color) => {
    const colors = value.colors ?? [];
    onChange({
      ...value,
      colors: colors.includes(c) ? colors.filter((x) => x !== c) : [...colors, c],
    });
  };

  const toggleSet = (code: string) => {
    const sets = value.sets ?? [];
    onChange({
      ...value,
      sets: sets.includes(code) ? sets.filter((s) => s !== code) : [...sets, code],
    });
  };

  const toggleTag = (id: string) => {
    const tags = value.tags ?? [];
    onChange({
      ...value,
      tags: tags.includes(id) ? tags.filter((t) => t !== id) : [...tags, id],
    });
  };

  const allTags = useMemo(() => Array.from(tagCatalog.values()), [tagCatalog]);
  const interactionTags = useMemo(
    () => allTags.filter((t) => (t.category ?? 'interaction') !== 'theme'),
    [allTags],
  );
  const themeTags = useMemo(
    () => allTags.filter((t) => t.category === 'theme'),
    [allTags],
  );
  const pinnedThemeIds = useMemo(
    () => (activeDeck ? deckThemes(activeDeck, graphCards, tagCatalog) : []),
    [activeDeck, graphCards, tagCatalog],
  );

  const baseFiltered = useMemo(() => applyFilter(cards, value), [cards, value]);
  const themeZeroResult = useMemo(() => {
    const cache = new Map<string, boolean>();
    return (tagId: string) => {
      const cached = cache.get(tagId);
      if (cached !== undefined) return cached;
      const result = !baseFiltered.some((c) => c.tags.some((t) => t.tagId === tagId));
      cache.set(tagId, result);
      return result;
    };
  }, [baseFiltered]);

  const selectedTags = value.tags ?? [];

  return (
    <div className="space-y-3 overflow-y-auto border-r border-neutral-800 p-4">
      <div>
        <label className="block text-xs uppercase tracking-wide text-neutral-400">Colors</label>
        <div className="mt-1 flex gap-1">
          {COLORS.map((c) => (
            <button
              key={c}
              onClick={() => toggleColor(c)}
              className={`h-7 w-7 rounded border ${value.colors?.includes(c) ? 'bg-amber-500 text-black' : 'border-neutral-700'}`}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      <div>
        <label className="block text-xs uppercase tracking-wide text-neutral-400">CMC max</label>
        <input
          type="number"
          min={0} max={20}
          value={value.cmcMax ?? ''}
          onChange={(e) => onChange({ ...value, cmcMax: e.target.value === '' ? undefined : Number(e.target.value) })}
          className="mt-1 w-20 bg-neutral-900 px-2 py-1"
        />
      </div>

      <div>
        <label htmlFor="text-filter" className="block text-xs uppercase tracking-wide text-neutral-400">Oracle text</label>
        <input
          id="text-filter"
          type="text"
          value={value.text ?? ''}
          onChange={(e) => onChange({ ...value, text: e.target.value || undefined })}
          className="mt-1 w-full bg-neutral-900 px-2 py-1"
        />
      </div>

      <div>
        <div className="flex items-center justify-between">
          <label className="block text-xs uppercase tracking-wide text-neutral-400">Sets</label>
          {value.sets?.length ? (
            <button
              onClick={() => onChange({ ...value, sets: undefined })}
              className="text-xs text-neutral-500 hover:text-neutral-300"
            >
              Clear
            </button>
          ) : null}
        </div>
        <ul className="mt-1 space-y-1">
          {STANDARD_SETS.map((s) => {
            const checked = value.sets?.includes(s.code) ?? false;
            return (
              <li key={s.code}>
                <label className="flex cursor-pointer items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleSet(s.code)}
                    className="h-3.5 w-3.5"
                  />
                  <span className="font-mono text-xs uppercase text-neutral-500">{s.code}</span>
                  <span className="truncate text-neutral-200">{s.name}</span>
                </label>
              </li>
            );
          })}
        </ul>
      </div>

      <TagFilterSection
        title="Interactions"
        tags={interactionTags}
        groupByAxis
        selected={selectedTags.filter((id) => {
          const def = tagCatalog.get(id);
          return def && (def.category ?? 'interaction') !== 'theme';
        })}
        onToggle={toggleTag}
      />

      <TagFilterSection
        title="Deck themes"
        tags={themeTags}
        pinnedTagIds={pinnedThemeIds}
        selected={selectedTags.filter((id) => tagCatalog.get(id)?.category === 'theme')}
        onToggle={toggleTag}
        zeroResultPreview={themeZeroResult}
      />
    </div>
  );
}
