type Point = { month: string; avgAqi: number };

export function MonthlyTrend({ title, points }: { title: string; points: Point[] }) {
  const max = Math.max(...points.map((p) => p.avgAqi), 1);

  return (
    <div className="space-y-3">
      <h3 className="text-sm font-medium text-zinc-700 dark:text-zinc-300">{title}</h3>
      <div className="space-y-2">
        {points.map((p) => (
          <div key={p.month} className="flex items-center gap-3 text-sm">
            <span className="w-24 shrink-0 text-zinc-500 dark:text-zinc-400">{p.month}</span>
            <div className="flex flex-1 items-center gap-2">
              <div className="h-2 flex-1 overflow-hidden rounded-full bg-zinc-100 dark:bg-zinc-900">
                <div
                  className="h-full rounded-full bg-sky-500"
                  style={{ width: `${(p.avgAqi / max) * 100}%` }}
                />
              </div>
              <span className="w-10 tabular-nums text-zinc-700 dark:text-zinc-200">
                {Math.round(p.avgAqi)}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
