import type { NextRequest } from "next/server";

/** Manual sync: `Authorization: Bearer <WAQI_SYNC_SECRET>`. */
export function assertSyncAuthorized(request: NextRequest): Response | null {
  const secret = process.env.WAQI_SYNC_SECRET?.trim();

  if (process.env.NODE_ENV === "production" && !secret) {
    return Response.json(
      { error: "Misconfigured server: WAQI_SYNC_SECRET is not set." },
      { status: 503 }
    );
  }

  if (!secret) return null;

  const auth = request.headers.get("authorization") ?? "";
  if (auth !== `Bearer ${secret}`) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  return null;
}

/** Cron / scheduler: `Authorization: Bearer <CRON_SECRET>`. */
export function assertCronAuthorized(request: NextRequest): Response | null {
  const secret = process.env.CRON_SECRET?.trim();

  if (process.env.NODE_ENV === "production" && !secret) {
    return Response.json(
      { error: "Misconfigured server: CRON_SECRET is not set." },
      { status: 503 }
    );
  }

  if (!secret) return null;

  const auth = request.headers.get("authorization") ?? "";
  if (auth !== `Bearer ${secret}`) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  return null;
}
