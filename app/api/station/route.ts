import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET() {
  const stations = await prisma.station.findMany({
    select: { id: true, name: true, stationUid: true, latitude: true, longitude: true },
    orderBy: { name: "asc" },
  });
  return NextResponse.json({ success: true, stations });
}
