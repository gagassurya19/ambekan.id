import { StationsTable } from "@/components/management/StationsTable";
import { SyncFromWaqiButton } from "@/components/management/SyncFromWaqiButton";
import { Card, CardTitle } from "@/components/ui/Card";
import { findAllStationsWithLatestAqi } from "@/lib/waqi/station-queries";

export const dynamic = "force-dynamic";

export default async function ManagementPage() {
  const pairs = await findAllStationsWithLatestAqi();

  const rows = pairs.map(({ station, latestRecord }) => ({
    id: station.id,
    stationUid: station.stationUid,
    stationName: station.name,
    aqiValue: latestRecord?.aqiValue ?? null,
    category: latestRecord?.category ?? null,
    source: station.source,
    recordedAt: latestRecord?.recordedAt.toISOString() ?? null,
    lastSyncAt: station.lastSyncAt.toISOString(),
  }));

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-semibold text-zinc-900 dark:text-zinc-50">
          Manajemen data
        </h1>
        <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
          Sinkron dari WAQI menambah <code className="rounded bg-zinc-100 px-1 dark:bg-zinc-900">AqiRecord</code>{" "}
          per stasiun. Tambah manual:{" "}
          <code className="rounded bg-zinc-100 px-1 dark:bg-zinc-900">POST /api/stations</code> (field{" "}
          <code className="rounded bg-zinc-100 px-1 dark:bg-zinc-900">name</code>).
        </p>
      </div>

      <Card>
        <CardTitle>Sinkron</CardTitle>
        <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
          Setiap sinkron menambahkan rekaman AQI baru untuk stasiun API. Stasiun sumber MANUAL tidak
          diubah.
        </p>
        <div className="mt-4">
          <SyncFromWaqiButton />
        </div>
      </Card>

      <Card>
        <CardTitle>Stasiun</CardTitle>
        <div className="mt-4">
          <StationsTable rows={rows} />
        </div>
      </Card>
    </div>
  );
}
