import type { NextRequest } from "next/server";

import { assertCronAuthorized } from "@/lib/auth/auth";
import { prisma } from "@/lib/db/prisma";
import { syncWaqiFromApi } from "@/lib/waqi/waqi";

export const maxDuration = 120;

export async function GET(request: NextRequest) {
  const denied = assertCronAuthorized(request);
  if (denied) return denied;

  try {
    const result = await syncWaqiFromApi(prisma);
    return Response.json({
      ok: true,
      recordsWritten: result.recordsWritten,
      durationMs: result.durationMs,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Cron sync failed";
    return Response.json({ ok: false, error: message }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  return GET(request);
}
