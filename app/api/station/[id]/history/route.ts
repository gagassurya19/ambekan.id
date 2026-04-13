import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const stationUid = parseInt(id, 10);

    if (isNaN(stationUid)) {
      return NextResponse.json({ success: false, error: "Invalid station ID" }, { status: 400 });
    }

    const station = await prisma.station.findUnique({
      where: { stationUid },
    });

    if (!station) {
      return NextResponse.json({ success: false, error: "Station not found in database" }, { status: 404 });
    }

    const records = await prisma.aqiRecord.findMany({
      where: { stationId: station.id },
      orderBy: { recordedAt: "asc" },
      select: {
        aqiValue: true,
        category: true,
        recordedAt: true,
      },
    });

    return NextResponse.json({ success: true, records });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
