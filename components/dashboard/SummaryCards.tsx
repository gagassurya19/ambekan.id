import { Card } from "@/components/ui/Card";
import { formatAqiValue } from "@/lib/waqi/helpers";

export function SummaryCards({
  totalStations,
  avgAqi,
  lastSyncLabel,
}: {
  totalStations: number;
  avgAqi: number;
  lastSyncLabel: string;
}) {
  const items = [
    { label: "Total stasiun", value: String(totalStations) },
    { label: "Rata-rata AQI", value: formatAqiValue(Math.round(avgAqi)) },
    { label: "Sinkron terakhir", value: lastSyncLabel },
  ];

  return (
    <div className="grid gap-4 sm:grid-cols-3">
      {items.map((item) => (
        <Card key={item.label} className="p-4">
          <p className="text-xs font-medium uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
            {item.label}
          </p>
          <p className="mt-2 text-2xl font-semibold text-zinc-900 dark:text-zinc-50">
            {item.value}
          </p>
        </Card>
      ))}
    </div>
  );
}
