import type { Filter } from '../lib/filter';
import type { Color } from '@shared/types';
import { STANDARD_SETS } from '@shared/sets';

const COLORS: Color[] = ['W', 'U', 'B', 'R', 'G'];

type Props = {
  value: Filter;
  onChange: (next: Filter) => void;
};

export default function FilterPanel({ value, onChange }: Props) {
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
    </div>
  );
}
