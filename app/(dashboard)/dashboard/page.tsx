import { MonthlyTrend } from "@/components/charts/MonthlyTrend";
import { PieDistribution } from "@/components/charts/PieDistribution";
import { SummaryCards } from "@/components/dashboard/SummaryCards";
import { Card, CardTitle } from "@/components/ui/Card";
import { prisma } from "@/lib/db/prisma";
import { findLatestAqiRecordByStationId } from "@/lib/waqi/station-queries";
import { formatRecordedAt } from "@/lib/utils/utils";

export const dynamic = "force-dynamic";

const PIE_COLORS = ["#22c55e", "#eab308", "#f97316", "#e11d48"];

function monthKey(d: Date) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
}

function monthLabel(key: string) {
  const [y, m] = key.split("-").map(Number);
  return new Date(y, m - 1, 1).toLocaleDateString("id-ID", {
    month: "short",
    year: "numeric",
  });
}

export default async function DashboardPage() {
  const [stationCount, trendRows, lastLog, latestByStationId] = await Promise.all([
    prisma.station.count(),
    prisma.aqiRecord.findMany({
      select: { aqiValue: true, recordedAt: true },
      orderBy: { recordedAt: "desc" },
      take: 100_000,
    }),
    prisma.syncLog.findFirst({ orderBy: { executedAt: "desc" } }),
    findLatestAqiRecordByStationId(),
  ]);

  const latestRecords = [...latestByStationId.values()];

  const avgAqi =
    latestRecords.length === 0
      ? 0
      : latestRecords.reduce((s, r) => s + r.aqiValue, 0) / latestRecords.length;

  const categoryCount = new Map<string, number>();
  for (const r of latestRecords) {
    categoryCount.set(r.category, (categoryCount.get(r.category) ?? 0) + 1);
  }

  const pieSegments = Array.from(categoryCount.entries())
    .map(([label, value], i) => ({
      label,
      value,
      color: PIE_COLORS[i % PIE_COLORS.length],
    }))
    .sort((a, b) => b.value - a.value);

  const byMonth = new Map<string, { sum: number; n: number }>();
  for (const r of trendRows) {
    const key = monthKey(new Date(r.recordedAt));
    const cur = byMonth.get(key) ?? { sum: 0, n: 0 };
    cur.sum += r.aqiValue;
    cur.n += 1;
    byMonth.set(key, cur);
  }

  const monthlyPoints = Array.from(byMonth.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .slice(-6)
    .map(([key, v]) => ({
      month: monthLabel(key),
      avgAqi: v.sum / v.n,
    }));

  const lastSyncLabel = lastLog
    ? `${lastLog.status} · ${formatRecordedAt(lastLog.executedAt)}`
    : "Belum ada log";

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-semibold text-zinc-900 dark:text-zinc-50">
          Visualisasi
        </h1>
        <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
          Ringkasan stasiun dan deret waktu AQI (tabel <code className="text-xs">aqi_records</code>
          ).
        </p>
      </div>

      <SummaryCards
        totalStations={stationCount}
        avgAqi={avgAqi}
        lastSyncLabel={lastSyncLabel}
      />

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardTitle>Distribusi kategori</CardTitle>
          <div className="mt-4">
            {pieSegments.length === 0 ? (
              <p className="text-sm text-zinc-500">Belum ada data.</p>
            ) : (
              <PieDistribution
                title="Stasiun menurut kategori (nilai AQI terakhir)"
                segments={pieSegments}
              />
            )}
          </div>
        </Card>
        <Card>
          <CardTitle>Tren rata-rata AQI (per bulan)</CardTitle>
          <div className="mt-4">
            {monthlyPoints.length === 0 ? (
              <p className="text-sm text-zinc-500">Belum ada data.</p>
            ) : (
              <MonthlyTrend title="Agregasi semua titik deret waktu AQI" points={monthlyPoints} />
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}
