type Segment = { label: string; value: number; color: string };

export function PieDistribution({
  title,
  segments,
}: {
  title: string;
  segments: Segment[];
}) {
  const total = segments.reduce((s, x) => s + x.value, 0) || 1;

  const gradientStops = segments.reduce<string[]>((stops, seg, i) => {
    const prev = segments.slice(0, i).reduce((s, x) => s + x.value, 0);
    const start = (prev / total) * 100;
    const end = ((prev + seg.value) / total) * 100;
    stops.push(`${seg.color} ${start}% ${end}%`);
    return stops;
  }, []);

  return (
    <div className="space-y-3">
      <h3 className="text-sm font-medium text-zinc-700 dark:text-zinc-300">{title}</h3>
      <div
        className="mx-auto h-40 w-40 rounded-full border border-zinc-200 dark:border-zinc-800"
        style={{
          background: `conic-gradient(${gradientStops.join(", ")})`,
        }}
      />
      <ul className="space-y-1 text-sm text-zinc-600 dark:text-zinc-400">
        {segments.map((s) => (
          <li key={s.label} className="flex justify-between gap-4">
            <span className="flex items-center gap-2">
              <span
                className="inline-block h-2.5 w-2.5 rounded-full"
                style={{ backgroundColor: s.color }}
              />
              {s.label}
            </span>
            <span className="tabular-nums">{s.value}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
