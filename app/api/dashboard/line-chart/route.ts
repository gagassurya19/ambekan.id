import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { parseDashboardRange } from "@/lib/helpers";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  try {
    const fromText = request.nextUrl.searchParams.get("from");
    const toText = request.nextUrl.searchParams.get("to");
    const { from, to } = parseDashboardRange(fromText, toText);

    const rows = await prisma.aqiRecord.findMany({
      where: { recordedAt: { gte: from, lte: to } },
      select: { aqiValue: true, recordedAt: true },
      orderBy: { recordedAt: "asc" },
    });

    const buckets = new Map<string, { sum: number; count: number }>();
    for (const row of rows) {
      const d = new Date(row.recordedAt);
      const key = `${d.getFullYear()}-${d.getMonth() + 1}`;
      const b = buckets.get(key) ?? { sum: 0, count: 0 };
      b.sum += row.aqiValue;
      b.count += 1;
      buckets.set(key, b);
    }

    const data = [...buckets.entries()]
      .sort(([a], [b]) => {
        const [ay, am] = a.split("-").map(Number);
        const [by, bm] = b.split("-").map(Number);
        return ay !== by ? ay - by : am - bm;
      })
      .map(([key, { sum, count }]) => {
        const [year, month] = key.split("-").map(Number);
        const label = new Date(year, month - 1).toLocaleDateString("id-ID", {
          month: "short",
          year: "numeric",
        });
        return { month: label, avgAqi: Math.round(sum / count) };
      });

    return NextResponse.json({ success: true, data });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
