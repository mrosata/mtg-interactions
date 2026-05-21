type Props = { cost: string | null };

const colorMap: Record<string, string> = {
  W: 'bg-yellow-100 text-yellow-900',
  U: 'bg-blue-300 text-blue-900',
  B: 'bg-neutral-800 text-neutral-100 border border-neutral-600',
  R: 'bg-red-300 text-red-900',
  G: 'bg-green-300 text-green-900',
  C: 'bg-neutral-400 text-neutral-900',
};

function symbolClass(symbol: string): string {
  return colorMap[symbol] ?? 'bg-neutral-300 text-neutral-900';
}

export default function ManaCost({ cost }: Props) {
  if (!cost) return null;
  const symbols = cost.match(/\{[^}]+\}/g) ?? [];
  if (symbols.length === 0) return null;
  return (
    <span className="inline-flex shrink-0 gap-0.5">
      {symbols.map((sym, i) => {
        const inner = sym.slice(1, -1);
        return (
          <span
            key={i}
            className={`inline-flex h-4 w-4 items-center justify-center rounded-full text-[9px] font-bold ${symbolClass(inner)}`}
          >
            {inner}
          </span>
        );
      })}
    </span>
  );
}
