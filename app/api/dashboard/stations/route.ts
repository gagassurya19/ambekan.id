import { NextRequest, NextResponse } from "next/server";
import { formatDistanceToNow } from "date-fns";
import { id as idLocale } from "date-fns/locale";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

const PAGE_SIZE = 10;

export async function GET(request: NextRequest) {
  try {
    const page = Math.max(1, parseInt(request.nextUrl.searchParams.get("page") ?? "1", 10) || 1);
    const q = request.nextUrl.searchParams.get("q")?.trim() || undefined;

    const nameFilter = q ? { name: { contains: q, mode: "insensitive" as const } } : undefined;

    const total = await prisma.station.count({ where: nameFilter });
    const stationRows = await prisma.station.findMany({
      where: nameFilter,
      orderBy: { name: "asc" },
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
      select: {
        stationUid: true,
        name: true,
        aqiRecords: {
          orderBy: { recordedAt: "desc" },
          take: 1,
          select: { aqiValue: true, recordedAt: true },
        },
      },
    });

    const items = stationRows.map((station) => {
      const latest = station.aqiRecords[0];
      return {
        id: station.stationUid.toString(),
        name: station.name,
        aqi: latest?.aqiValue ?? 0,
        updatedLabel: latest?.recordedAt
          ? formatDistanceToNow(latest.recordedAt, { addSuffix: true, locale: idLocale })
          : "Belum ada data",
      };
    });

    return NextResponse.json({ success: true, items, total, page, pageSize: PAGE_SIZE });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
