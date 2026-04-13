import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { parseDashboardRange } from "@/lib/helpers";

export const dynamic = "force-dynamic";

const DATE_FMT = new Intl.DateTimeFormat("id-ID", {
  dateStyle: "medium",
  timeStyle: "short",
});

export async function GET(request: NextRequest) {
  try {
    const fromText = request.nextUrl.searchParams.get("from");
    const toText = request.nextUrl.searchParams.get("to");
    const { from, to } = parseDashboardRange(fromText, toText);

    const rows = await prisma.aqiRecord.findMany({
      where: { recordedAt: { gte: from, lte: to } },
      orderBy: { recordedAt: "desc" },
      select: { stationId: true, aqiValue: true },
    });

    const seen = new Set<string>();
    const values: number[] = [];
    for (const row of rows) {
      if (!seen.has(row.stationId)) {
        seen.add(row.stationId);
        values.push(row.aqiValue);
      }
    }

    const lastLog = await prisma.syncLog.findFirst({ orderBy: { executedAt: "desc" } });
    const total = values.length;
    const sum = values.reduce((s, v) => s + v, 0);

    return NextResponse.json({
      success: true,
      stats: {
        totalStations: total,
        avgAqi: total > 0 ? sum / total : 0,
        highestAqi: total > 0 ? Math.max(...values) : 0,
        lowestAqi: total > 0 ? Math.min(...values) : 0,
        lastSyncLabel: lastLog ? DATE_FMT.format(lastLog.executedAt) : "Belum ada log",
      },
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
