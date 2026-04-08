import { DataSource } from "@prisma/client";
import type { NextRequest } from "next/server";

import { prisma } from "@/lib/db/prisma";
import { categoryFromAqi } from "@/lib/utils/utils";

type RouteContext = { params: Promise<{ id: string }> };

export async function GET(_request: NextRequest, context: RouteContext) {
  const { id } = await context.params;
  const station = await prisma.station.findUnique({
    where: { id },
    include: {
      aqiRecords: { orderBy: { recordedAt: "desc" }, take: 20 },
    },
  });
  if (!station) return Response.json({ error: "Not found" }, { status: 404 });
  return Response.json(station);
}

export async function PATCH(request: NextRequest, context: RouteContext) {
  const { id } = await context.params;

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
  const data: {
    name?: string;
    latitude?: number;
    longitude?: number;
  } = {};

  if (typeof b.name === "string") data.name = b.name.trim();
  if (typeof b.stationName === "string") data.name = b.stationName.trim();
  if (typeof b.latitude === "number" && Number.isFinite(b.latitude))
    data.latitude = b.latitude;
  if (typeof b.longitude === "number" && Number.isFinite(b.longitude))
    data.longitude = b.longitude;

  const hasAqiPatch =
    typeof b.aqiValue === "number" && Number.isFinite(b.aqiValue as number);

  if (Object.keys(data).length === 0 && !hasAqiPatch) {
    return Response.json({ error: "No updatable fields provided" }, { status: 400 });
  }

  try {
    const station = await prisma.$transaction(async (tx) => {
      const updated =
        Object.keys(data).length > 0
          ? await tx.station.update({
              where: { id },
              data: {
                ...data,
                lastSyncAt: new Date(),
                source: DataSource.MANUAL,
              },
            })
          : await tx.station.update({
              where: { id },
              data: { source: DataSource.MANUAL, lastSyncAt: new Date() },
            });

      if (hasAqiPatch) {
        const aqiValue = b.aqiValue as number;
        const category =
          typeof b.category === "string" && b.category.trim()
            ? b.category.trim()
            : categoryFromAqi(aqiValue);
        const recordedAt =
          typeof b.recordedAt === "string" ? new Date(b.recordedAt) : new Date();

        await tx.aqiRecord.create({
          data: {
            stationId: id,
            aqiValue,
            category,
            recordedAt,
          },
        });
      }

      return updated;
    });

    return Response.json(station);
  } catch {
    return Response.json({ error: "Not found or update failed" }, { status: 404 });
  }
}

export async function DELETE(_request: NextRequest, context: RouteContext) {
  const { id } = await context.params;

  try {
    await prisma.station.delete({ where: { id } });
    return new Response(null, { status: 204 });
  } catch {
    return Response.json({ error: "Not found" }, { status: 404 });
  }
}
