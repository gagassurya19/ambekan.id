import { DataSource } from "@prisma/client";
import type { NextRequest } from "next/server";

import { prisma } from "@/lib/db/prisma";
import { findAllStationsWithLatestAqi } from "@/lib/waqi/station-queries";
import { categoryFromAqi } from "@/lib/utils/utils";

export async function GET() {
  const rows = await findAllStationsWithLatestAqi();
  return Response.json(
    rows.map(({ station, latestRecord }) => ({
      ...station,
      latestAqi: latestRecord,
    }))
  );
}

export async function POST(request: NextRequest) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid JSON" }, { status: 400 });
  }

  if (!body || typeof body !== "object") {
    return Response.json({ error: "Expected object body" }, { status: 400 });
  }

  const b = body as Record<string, unknown>;
  const stationUid = Number(b.stationUid);
  const name = String(b.name ?? b.stationName ?? "").trim();
  const aqiValue = Number(b.aqiValue);
  let category = String(b.category ?? "").trim();
  const latitude = Number(b.latitude);
  const longitude = Number(b.longitude);

  if (
    !Number.isFinite(stationUid) ||
    !name ||
    !Number.isFinite(aqiValue) ||
    !Number.isFinite(latitude) ||
    !Number.isFinite(longitude)
  ) {
    return Response.json(
      {
        error:
          "Required: stationUid (number), name (or stationName), aqiValue, latitude, longitude; optional category",
      },
      { status: 400 }
    );
  }

  if (!category) category = categoryFromAqi(aqiValue);

  const recordedAt =
    typeof b.recordedAt === "string" ? new Date(b.recordedAt) : new Date();

  try {
    const station = await prisma.$transaction(async (tx) => {
      const s = await tx.station.create({
        data: {
          stationUid,
          name,
          latitude,
          longitude,
          source: DataSource.MANUAL,
          lastSyncAt: new Date(),
        },
      });
      await tx.aqiRecord.create({
        data: {
          stationId: s.id,
          aqiValue,
          category,
          recordedAt,
        },
      });
      return s;
    });
    return Response.json(station, { status: 201 });
  } catch {
    return Response.json(
      { error: "Create failed (duplicate stationUid or invalid data)" },
      { status: 409 }
    );
  }
}
