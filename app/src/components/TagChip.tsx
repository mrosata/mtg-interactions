import type { CardTag, TagDef } from '@shared/types';

type Props = { tag: CardTag; def?: TagDef };

export default function TagChip({ tag, def }: Props) {
  const color =
    tag.axis === 'effect'
      ? 'bg-amber-900 text-amber-200'
      : tag.axis === 'condition'
        ? 'bg-violet-900 text-violet-200'
        : 'bg-sky-900 text-sky-200';
  return (
    <span
      className={`inline-block rounded px-2 py-0.5 text-xs ${color}`}
      title={def?.description ?? tag.tagId}
    >
      {def?.label ?? tag.tagId}
    </span>
  );
}
