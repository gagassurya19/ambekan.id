import type { NextRequest } from "next/server";

import { assertSyncAuthorized } from "@/lib/auth/auth";
import { prisma } from "@/lib/db/prisma";
import { syncWaqiFromApi } from "@/lib/waqi/waqi";

export const maxDuration = 120;

export async function POST(request: NextRequest) {
  const denied = assertSyncAuthorized(request);
  if (denied) return denied;

  try {
    const result = await syncWaqiFromApi(prisma);
    return Response.json({
      ok: true,
      recordsWritten: result.recordsWritten,
      durationMs: result.durationMs,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Sync failed";
    return Response.json({ ok: false, error: message }, { status: 500 });
  }
}
