type Props = { countsByCmc: number[]; max: number };

export default function ManaCurve({ countsByCmc, max }: Props) {
  const safeMax = Math.max(1, max);
  return (
    <div className="flex h-24 items-end gap-1">
      {countsByCmc.map((n, i) => (
        <div key={i} className="flex w-6 flex-col items-center">
          <div
            className="w-full bg-amber-500"
            style={{ height: `${(n / safeMax) * 100}%` }}
            title={`CMC ${i}: ${n}`}
          />
          <span className="mt-1 text-[10px] text-neutral-400">{i === 7 ? '7+' : i}</span>
        </div>
      ))}
    </div>
  );
}
