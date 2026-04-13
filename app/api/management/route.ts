import { NextRequest, NextResponse } from "next/server";
import { DataSource, Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

type StationPayload = {
  stationUid?: number | string;
  name?: string;
  latitude?: number | string;
  longitude?: number | string;
};

const SORT_KEYS = [
  "name",
  "stationUid",
  "aqiValue",
  "category",
  "source",
  "lastSyncAt",
] as const;

export async function GET(request: NextRequest) {
  try {
    const q = request.nextUrl.searchParams.get("q")?.trim() ?? "";
    const pageValue = Number(request.nextUrl.searchParams.get("page"));
    const page = Number.isInteger(pageValue) && pageValue > 0 ? pageValue : 1;

    const pageSizeValue = Number(request.nextUrl.searchParams.get("pageSize"));
    let pageSize = Number.isInteger(pageSizeValue) && pageSizeValue > 0 ? pageSizeValue : 10;
    if (pageSize > 50) pageSize = 50;

    const sortByValue = request.nextUrl.searchParams.get("sortBy");
    const sortBy = SORT_KEYS.includes(sortByValue as (typeof SORT_KEYS)[number]) ? sortByValue : "name";
    const sortDir = request.nextUrl.searchParams.get("sortDir") === "desc" ? "desc" : "asc";
    const offset = (page - 1) * pageSize;
    const keyword = q ? `%${q}%` : "";

    let orderBy = Prisma.sql`s.name ${sortDir === "desc" ? Prisma.sql`DESC` : Prisma.sql`ASC`}`;
    if (sortBy === "stationUid") orderBy = Prisma.sql`s.station_uid ${sortDir === "desc" ? Prisma.sql`DESC` : Prisma.sql`ASC`}`;
    if (sortBy === "aqiValue") orderBy = Prisma.sql`COALESCE(r.aqi_value, -2147483648) ${sortDir === "desc" ? Prisma.sql`DESC` : Prisma.sql`ASC`}`;
    if (sortBy === "category") orderBy = Prisma.sql`COALESCE(r.category, '') ${sortDir === "desc" ? Prisma.sql`DESC` : Prisma.sql`ASC`}`;
    if (sortBy === "source") orderBy = Prisma.sql`s.source ${sortDir === "desc" ? Prisma.sql`DESC` : Prisma.sql`ASC`}`;
    if (sortBy === "lastSyncAt") orderBy = Prisma.sql`s.last_sync_at ${sortDir === "desc" ? Prisma.sql`DESC` : Prisma.sql`ASC`}`;

    const whereSearch = q
      ? Prisma.sql`WHERE (
          s.name ILIKE ${keyword}
          OR CAST(s.station_uid AS TEXT) ILIKE ${keyword}
          OR CAST(s.source AS TEXT) ILIKE ${keyword}
          OR COALESCE(r.category, '') ILIKE ${keyword}
        )`
      : Prisma.empty;

    const countRows = await prisma.$queryRaw<Array<{ total: bigint }>>(Prisma.sql`
      SELECT COUNT(*)::bigint AS total
      FROM stations s
      LEFT JOIN LATERAL (
        SELECT ar.category
        FROM aqi_records ar
        WHERE ar.station_id = s.id
        ORDER BY ar.recorded_at DESC
        LIMIT 1
      ) r ON true
      ${whereSearch}
    `);

    const rows = await prisma.$queryRaw<Array<{
      id: string;
      station_uid: number;
      name: string;
      latitude: number;
      longitude: number;
      source: "API" | "MANUAL";
      last_sync_at: Date;
      aqi_value: number | null;
      category: string | null;
      recorded_at: Date | null;
    }>>(Prisma.sql`
      SELECT
        s.id,
        s.station_uid,
        s.name,
        s.latitude,
        s.longitude,
        s.source,
        s.last_sync_at,
        r.aqi_value,
        r.category,
        r.recorded_at
      FROM stations s
      LEFT JOIN LATERAL (
        SELECT ar.aqi_value, ar.category, ar.recorded_at
        FROM aqi_records ar
        WHERE ar.station_id = s.id
        ORDER BY ar.recorded_at DESC
        LIMIT 1
      ) r ON true
      ${whereSearch}
      ORDER BY ${orderBy}, s.id ASC
      LIMIT ${pageSize}
      OFFSET ${offset}
    `);

    const total = Number(countRows[0]?.total ?? 0);
    const data = rows.map((row) => ({
      station: {
        id: row.id,
        stationUid: row.station_uid,
        name: row.name,
        latitude: row.latitude,
        longitude: row.longitude,
        source: row.source,
        lastSyncAt: row.last_sync_at,
      },
      latestRecord: row.aqi_value == null
        ? null
        : {
            aqiValue: row.aqi_value,
            category: row.category ?? "",
            recordedAt: row.recorded_at ?? row.last_sync_at,
          },
    }));

    return NextResponse.json({ success: true, data, total, page, pageSize, sortBy, sortDir, q });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message ?? "Gagal memuat data manajemen" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as StationPayload;
    const stationUid = Number(body.stationUid);
    const name = typeof body.name === "string" ? body.name.trim() : "";
    const latitude = Number(body.latitude);
    const longitude = Number(body.longitude);

    if (!Number.isInteger(stationUid) || stationUid === 0) {
      return NextResponse.json({ success: false, error: "stationUid wajib berupa angka bulat (boleh plus/minus), tidak boleh 0" }, { status: 400 });
    }
    if (name.length < 3) {
      return NextResponse.json({ success: false, error: "Nama stasiun minimal 3 karakter" }, { status: 400 });
    }
    if (!Number.isFinite(latitude) || latitude < -90 || latitude > 90) {
      return NextResponse.json({ success: false, error: "Latitude harus berada di antara -90 sampai 90" }, { status: 400 });
    }
    if (!Number.isFinite(longitude) || longitude < -180 || longitude > 180) {
      return NextResponse.json({ success: false, error: "Longitude harus berada di antara -180 sampai 180" }, { status: 400 });
    }

    const created = await prisma.station.create({
      data: {
        stationUid,
        name,
        latitude,
        longitude,
        source: DataSource.MANUAL,
        lastSyncAt: new Date(),
      },
      select: {
        id: true,
        stationUid: true,
        name: true,
        latitude: true,
        longitude: true,
        source: true,
        lastSyncAt: true,
      },
    });

    return NextResponse.json({ success: true, station: created }, { status: 201 });
  } catch (error: any) {
    const message = error?.code === "P2002"
      ? "stationUid sudah dipakai stasiun lain"
      : error.message ?? "Gagal membuat data stasiun";
    return NextResponse.json({ success: false, error: message }, { status: 400 });
  }
}
