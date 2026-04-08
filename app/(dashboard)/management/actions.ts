"use server";

import { prisma } from "@/lib/db/prisma";
import { syncWaqiFromApi } from "@/lib/waqi/waqi";

export type SyncActionState =
  | { ok: true; recordsWritten: number; durationMs: number }
  | { ok: false; message: string };

export async function syncFromWaqiAction(): Promise<SyncActionState> {
  try {
    const result = await syncWaqiFromApi(prisma);
    return {
      ok: true,
      recordsWritten: result.recordsWritten,
      durationMs: result.durationMs,
    };
  } catch (error) {
    const message = error instanceof Error ? error.message : "Sinkron gagal";
    return { ok: false, message };
  }
}
