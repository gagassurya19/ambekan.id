import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

const INDONESIA = { latMin: -11, latMax: 6, lonMin: 95, lonMax: 141 };
const NEIGHBOR_KEYWORDS = ["Malaysia", "Singapore", "Brunei", "Thailand", "Vietnam", "Philippines"];

function getWaqiBboxUrl() {
  const token = process.env.WAQI_TOKEN;
  const bbox = process.env.WAQI_BBOX ?? "-11.092166,93.867188,6.315299,141.064453";
  return `https://api.waqi.info/v2/map/bounds?latlng=${bbox}&networks=all&token=${token}`;
}

function categoryFromAqi(aqi: number): string {
  if (aqi > 200) return "Sangat Tidak Sehat";
  if (aqi > 100) return "Tidak Sehat";
  if (aqi > 50) return "Sedang";
  return "Bagus";
}

export async function POST() {
  try {
    const response = await fetch(getWaqiBboxUrl());
    const json = await response.json();

    const records = [];

    for (const item of json.data) {
      // Skip stations outside Indonesia
      const inIndonesia =
        item.lat >= INDONESIA.latMin && item.lat <= INDONESIA.latMax &&
        item.lon >= INDONESIA.lonMin && item.lon <= INDONESIA.lonMax;
      if (!inIndonesia) continue;

      // Skip neighboring countries
      const stationName = item.station?.name ?? "";
      const isNeighbor = NEIGHBOR_KEYWORDS.some((kw) =>
        stationName.toLowerCase().includes(kw.toLowerCase())
      );
      if (isNeighbor) continue;

      const aqiValue = parseInt(item.aqi);
      if (isNaN(aqiValue)) continue;

      const station = await prisma.station.upsert({
        where: { stationUid: item.uid },
        update: { lastSyncAt: new Date() },
        create: {
          stationUid: item.uid,
          name: item.station.name,
          latitude: item.lat,
          longitude: item.lon,
        },
      });

      // Skip if AQI hasn't changed
      const latest = await prisma.aqiRecord.findFirst({
        where: { stationId: station.id },
        orderBy: { recordedAt: "desc" },
      });
      if (latest && latest.aqiValue === aqiValue) continue;

      records.push({
        stationId: station.id,
        aqiValue,
        category: categoryFromAqi(aqiValue),
        recordedAt: new Date(item.station.time),
      });
    }

    let recordsWritten = 0;
    if (records.length > 0) {
      await prisma.aqiRecord.createMany({ data: records, skipDuplicates: true });
      recordsWritten = records.length;
    }

    await prisma.syncLog.create({
      data: { status: "SUCCESS", dataCount: recordsWritten },
    });

    return NextResponse.json({ success: true, recordsWritten });
  } catch (error: any) {
    await prisma.syncLog.create({
      data: { status: "FAILED", dataCount: 0, err: error.message },
    });
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
