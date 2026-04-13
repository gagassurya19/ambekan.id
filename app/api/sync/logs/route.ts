import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const logsData = await prisma.syncLog.findMany({
      orderBy: { executedAt: "desc" },
    });
    return NextResponse.json({ success: true, logsData });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
