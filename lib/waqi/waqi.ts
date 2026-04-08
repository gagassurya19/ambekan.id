import { mkdir, writeFile } from "fs/promises";
import path from "path";

import { DataSource, type PrismaClient } from "@prisma/client";

import { categoryFromAqi } from "@/lib/waqi/helpers";
import type { CleanedWaqiRow, WaqiMapBoundsItem } from "@/lib/waqi/types";

const NEIGHBOR_KEYWORDS = [
  "Malaysia",
  "Singapore",
  "Brunei",
  "Thailand",
  "Vietnam",
  "Philippines",
] as const;

const INDONESIA = { latMin: -11, latMax: 6, lonMin: 95, lonMax: 141 } as const;

const BATCH_SIZE = 40;

export function getWaqiMapBoundsUrl(): string {
  const token = process.env.WAQI_TOKEN;
  const bbox = process.env.WAQI_BBOX;
  const url = process.env.WAQI_URL;

  if (url?.trim()) return url.trim();
  if (!token) throw new Error("Missing env: WAQI_TOKEN");
  if (!bbox) throw new Error("Missing env: WAQI_BBOX");

  return `https://api.waqi.info/v2/map/bounds?latlng=${encodeURIComponent(
    bbox
  )}&networks=all&token=${encodeURIComponent(token)}`;
}

function isNeighborStation(name: string): boolean {
  const lower = name.toLowerCase();
  return NEIGHBOR_KEYWORDS.some((c) => lower.includes(c.toLowerCase()));
}

export function cleanWaqiMapBoundsItems(raw: WaqiMapBoundsItem[]): CleanedWaqiRow[] {
  return raw
    .filter((item) => {
      const { lat, lon } = item;
      const inIndo =
        lat >= INDONESIA.latMin &&
        lat <= INDONESIA.latMax &&
        lon >= INDONESIA.lonMin &&
        lon <= INDONESIA.lonMax;

      const aqiStr = String(item.aqi);
      const hasAqi = aqiStr !== "-" && !Number.isNaN(Number.parseInt(aqiStr, 10));

      const stationName = String(item.station?.name ?? "");
      return inIndo && hasAqi && !isNeighborStation(stationName);
    })
    .map((item) => {
      const aqiValue = Number.parseInt(String(item.aqi), 10);
      const stationName = String(item.station?.name ?? "").trim() || "Unknown";
      const time = item.station?.time;
      const recordedAt = time ? new Date(time) : new Date();

      return {
        stationUid: item.uid,
        stationName,
        aqiValue,
        category: categoryFromAqi(aqiValue),
        latitude: item.lat,
        longitude: item.lon,
        recordedAt,
      };
    });
}

export async function fetchCleanedWaqiRows(url: string): Promise<CleanedWaqiRow[]> {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`WAQI HTTP ${response.status} ${response.statusText}`);
  }

  const payload: unknown = await response.json();
  const root =
    payload && typeof payload === "object" && "data" in payload
      ? (payload as { data: unknown }).data
      : undefined;

  const rawData =
    root && typeof root === "object" && "data" in root && Array.isArray((root as { data: unknown }).data)
      ? (root as { data: WaqiMapBoundsItem[] }).data
      : Array.isArray(root)
        ? (root as WaqiMapBoundsItem[])
        : [];

  if (!Array.isArray(rawData)) {
    throw new Error("Unexpected WAQI response shape (expected array data).");
  }

  return cleanWaqiMapBoundsItems(rawData);
}

async function upsertApiBatch(
  db: PrismaClient,
  rows: CleanedWaqiRow[],
  manualUidSet: Set<number>
): Promise<number> {
  let written = 0;

  for (const row of rows) {
    if (manualUidSet.has(row.stationUid)) continue;

    const station = await db.station.upsert({
      where: { stationUid: row.stationUid },
      create: {
        stationUid: row.stationUid,
        name: row.stationName,
        latitude: row.latitude,
        longitude: row.longitude,
        source: DataSource.API,
        lastSyncAt: new Date(),
      },
      update: {
        name: row.stationName,
        latitude: row.latitude,
        longitude: row.longitude,
        lastSyncAt: new Date(),
      },
    });

    await db.aqiRecord.create({
      data: {
        stationId: station.id,
        aqiValue: row.aqiValue,
        category: row.category,
        recordedAt: row.recordedAt,
      },
    });
    written += 1;
  }

  return written;
}

/**
 * Menyimpan hasil WAQI: upsert `Station`, menambah `AqiRecord` (deret waktu).
 * Stasiun `MANUAL` tidak disentuh (per `stationUid`).
 */
export async function persistWaqiRowsToDatabase(
  prisma: PrismaClient,
  rows: CleanedWaqiRow[]
): Promise<number> {
  if (rows.length === 0) return 0;

  let total = 0;
  for (let i = 0; i < rows.length; i += BATCH_SIZE) {
    const batch = rows.slice(i, i + BATCH_SIZE);
    const uids = batch.map((r) => r.stationUid);
    const manualRows = await prisma.station.findMany({
      where: { stationUid: { in: uids }, source: DataSource.MANUAL },
      select: { stationUid: true },
    });
    const manualUidSet = new Set(manualRows.map((r) => r.stationUid));
    total += await upsertApiBatch(prisma, batch, manualUidSet);
  }

  return total;
}

export type WaqiSyncResult = {
  /** Jumlah baris `AqiRecord` yang ditambahkan pada siklus sync ini. */
  recordsWritten: number;
  durationMs: number;
};

export async function loadCleanedWaqiRows(): Promise<CleanedWaqiRow[]> {
  return fetchCleanedWaqiRows(getWaqiMapBoundsUrl());
}

/** Fetch WAQI → upsert DB → tulis `SyncLog`. */
export async function syncWaqiFromApi(prisma: PrismaClient): Promise<WaqiSyncResult> {
  const started = performance.now();

  try {
    const cleaned = await loadCleanedWaqiRows();
    const recordsWritten = await persistWaqiRowsToDatabase(prisma, cleaned);

    await prisma.syncLog.create({
      data: { status: "SUCCESS", dataCount: recordsWritten },
    });

    return {
      recordsWritten,
      durationMs: Math.round(performance.now() - started),
    };
  } catch (error) {
    await prisma.syncLog.create({
      data: { status: "FAILED", dataCount: 0 },
    });
    throw error;
  }
}

export async function exportCleanedRowsToFile(
  rows: CleanedWaqiRow[],
  outDir?: string
): Promise<string> {
  const dir = outDir ?? path.join(process.cwd(), "data", "waqi");
  await mkdir(dir, { recursive: true });
  const stamp = new Date().toISOString().replace(/[:.]/g, "-");
  const filepath = path.join(dir, `waqi-cleaned-${stamp}.json`);
  const serializable = rows.map((r) => ({
    uid: r.stationUid,
    location: r.stationName,
    aqi: r.aqiValue,
    category: r.category,
    dateTime: r.recordedAt.toISOString(),
    coordinates: `${r.latitude}, ${r.longitude}`,
  }));
  await writeFile(filepath, `${JSON.stringify(serializable, null, 2)}\n`, "utf8");
  return filepath;
}
