import { NextRequest, NextResponse } from "next/server";
import { DataSource } from "@prisma/client";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

type StationPayload = {
  name?: string;
  latitude?: number | string;
  longitude?: number | string;
};

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = (await request.json()) as StationPayload;
    const name = typeof body.name === "string" ? body.name.trim() : "";
    const latitude = Number(body.latitude);
    const longitude = Number(body.longitude);

    if (name.length < 3) {
      return NextResponse.json({ success: false, error: "Nama stasiun minimal 3 karakter" }, { status: 400 });
    }
    if (!Number.isFinite(latitude) || latitude < -90 || latitude > 90) {
      return NextResponse.json({ success: false, error: "Latitude harus berada di antara -90 sampai 90" }, { status: 400 });
    }
    if (!Number.isFinite(longitude) || longitude < -180 || longitude > 180) {
      return NextResponse.json({ success: false, error: "Longitude harus berada di antara -180 sampai 180" }, { status: 400 });
    }

    const updated = await prisma.station.update({
      where: { id },
      data: { name, latitude, longitude, source: DataSource.MANUAL },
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

    return NextResponse.json({ success: true, station: updated });
  } catch (error: any) {
    let message = error.message ?? "Gagal memperbarui data stasiun";
    if (error?.code === "P2002") message = "stationUid sudah dipakai stasiun lain";
    if (error?.code === "P2025") message = "Data stasiun tidak ditemukan";
    return NextResponse.json({ success: false, error: message }, { status: 400 });
  }
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    await prisma.station.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (error: any) {
    const message = error?.code === "P2025"
      ? "Data stasiun tidak ditemukan"
      : error.message ?? "Gagal menghapus data stasiun";
    return NextResponse.json({ success: false, error: message }, { status: 400 });
  }
}
