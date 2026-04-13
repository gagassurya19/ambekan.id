import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { parseDashboardRange } from "@/lib/helpers";

export const dynamic = "force-dynamic";

const PIE_ORDER = ["bagus", "sedang", "ts", "sts"] as const;

export async function GET(request: NextRequest) {
  try {
    const fromText = request.nextUrl.searchParams.get("from");
    const toText = request.nextUrl.searchParams.get("to");
    const { from, to } = parseDashboardRange(fromText, toText);

    const rows = await prisma.aqiRecord.findMany({
      where: { recordedAt: { gte: from, lte: to } },
      orderBy: { recordedAt: "desc" },
      select: { stationId: true, category: true },
    });

    const seen = new Set<string>();
    const counts: Record<(typeof PIE_ORDER)[number], number> = { bagus: 0, sedang: 0, ts: 0, sts: 0 };

    for (const row of rows) {
      if (!seen.has(row.stationId)) {
        seen.add(row.stationId);

        const category = row.category.toLowerCase();
        if (category.includes("sangat")) {
          counts.sts += 1;
        } else if (category.includes("tidak sehat")) {
          counts.ts += 1;
        } else if (category.includes("sedang")) {
          counts.sedang += 1;
        } else {
          counts.bagus += 1;
        }
      }
    }

    const data = PIE_ORDER
      .filter((key) => counts[key] > 0)
      .map((key) => ({ category: key, station: counts[key], fill: `var(--color-${key})` }));

    return NextResponse.json({ success: true, data });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
