import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    if (!id) {
      return NextResponse.json({ success: false, error: "Station ID is required" }, { status: 400 });
    }

    const token = process.env.WAQI_TOKEN;
    const res = await fetch(`https://api.waqi.info/feed/@${id}/?token=${token}`, {
      next: { revalidate: 3600 },
    });
    const result = await res.json();

    if (result.status !== "ok") {
      return NextResponse.json({ success: false, error: "Station not found" }, { status: 404 });
    }

    const d = result.data;

    return NextResponse.json({
      success: true,
      station: {
        name: d.city.name,
        location: d.city.location,
        latlng: d.city.geo,
      },
      pollutants: {
        aqi: d.aqi,
        pm25: d.iaqi.pm25?.v,
        pm10: d.iaqi.pm10?.v,
        no2: d.iaqi.no2?.v,
        so2: d.iaqi.so2?.v,
        o3: d.iaqi.o3?.v,
        co: d.iaqi.co?.v,
        temp: d.iaqi.t?.v,
        humidity: d.iaqi.h?.v,
      },
      updatedAt: d.time.s,
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
