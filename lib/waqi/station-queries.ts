import type { AqiRecord, Station } from "@prisma/client";

import { prisma } from "@/lib/db/prisma";

const PAIR_CHUNK = 100;

export type StationWithLatestAqi = {
  station: Station;
  latestRecord: AqiRecord | null;
};

/** `AqiRecord` terbaru per `stationId` (berdasarkan `recordedAt`). */
export async function findLatestAqiRecordByStationId(): Promise<Map<string, AqiRecord>> {
  const groups = await prisma.aqiRecord.groupBy({
    by: ["stationId"],
    _max: { recordedAt: true },
  });

  const pairs = groups
    .filter((g) => g._max.recordedAt != null)
    .map((g) => ({
      stationId: g.stationId,
      recordedAt: g._max.recordedAt as Date,
    }));

  const records: AqiRecord[] = [];
  for (let i = 0; i < pairs.length; i += PAIR_CHUNK) {
    const chunk = pairs.slice(i, i + PAIR_CHUNK);
    const batch = await prisma.aqiRecord.findMany({
      where: {
        OR: chunk.map((p) => ({
          stationId: p.stationId,
          recordedAt: p.recordedAt,
        })),
      },
    });
    records.push(...batch);
  }

  const map = new Map<string, AqiRecord>();
  for (const r of records) {
    map.set(r.stationId, r);
  }
  return map;
}

/** Semua stasiun beserta rekaman AQI terakhir (jika ada). */
export async function findAllStationsWithLatestAqi(): Promise<StationWithLatestAqi[]> {
  const stations = await prisma.station.findMany({
    orderBy: { lastSyncAt: "desc" },
  });
  const latestByStationId = await findLatestAqiRecordByStationId();
  return stations.map((station) => ({
    station,
    latestRecord: latestByStationId.get(station.id) ?? null,
  }));
}
