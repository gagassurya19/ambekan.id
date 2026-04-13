"use client"

import { useState, useEffect } from "react"
import { MapPin } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card"
import { Badge } from "@/components/ui/badge"
import { getAqiVisual } from "@/lib/helpers"

type StationDetail = {
  station: { name: string; location: string; latlng: [number, number] };
  pollutants: {
    aqi: number;
    pm25?: number;
    pm10?: number;
    no2?: number;
    so2?: number;
    o3?: number;
    co?: number;
    temp?: number;
    humidity?: number;
  };
  updatedAt: string;
};

export function StationOverview({ id }: { id: string }) {
  const [data, setData] = useState<StationDetail | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    fetch(`/api/station/${id}`)
      .then((res) => res.json())
      .then((res) => {
        if (!cancelled && res.success) setData(res)
      })
      .catch(() => { if (!cancelled) setData(null) })
      .finally(() => { if (!cancelled) setLoading(false) })
    return () => { cancelled = true }
  }, [id])

  if (loading) {
    return (
      <div className="space-y-4 animate-pulse">
        <div className="rounded-lg border border-zinc-100 dark:border-zinc-800 h-28 bg-zinc-50 dark:bg-zinc-900" />
        <div className="rounded-lg border border-zinc-100 dark:border-zinc-800 h-48 bg-zinc-50 dark:bg-zinc-900" />
      </div>
    )
  }

  if (!data) {
    return (
      <div className="rounded-lg border border-zinc-100 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900 p-6 text-center space-y-1">
        <p className="text-sm font-medium text-zinc-700 dark:text-zinc-300">Stasiun tidak ditemukan</p>
        <p className="text-xs text-zinc-400">ID tidak valid atau WAQI API tidak merespons.</p>
      </div>
    )
  }

  const { station, pollutants, updatedAt } = data
  const style = getAqiVisual(pollutants.aqi)

  const pollutantList = [
    { label: "PM2.5", value: pollutants.pm25, unit: "µg/m³" },
    { label: "PM10", value: pollutants.pm10, unit: "µg/m³" },
    { label: "NO₂", value: pollutants.no2, unit: "ppb" },
    { label: "SO₂", value: pollutants.so2, unit: "ppb" },
    { label: "O₃", value: pollutants.o3, unit: "ppb" },
    { label: "CO", value: pollutants.co, unit: "ppm" },
    { label: "Suhu", value: pollutants.temp, unit: "°C" },
    { label: "Kelembapan", value: pollutants.humidity, unit: "%" },
  ]

  return (
    <div className="space-y-4">
      <div className="rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 overflow-hidden">
        <div className={`h-1 ${style.accentClass}`} />
        <div className="p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="text-xl font-semibold text-zinc-900 dark:text-zinc-50">
                {station.name}
              </h1>
              <Badge className={`${style.badgeClass} border text-xs font-medium px-2`}>
                {style.label}
              </Badge>
            </div>
            <p className="text-sm text-zinc-500 flex items-start gap-1.5 md:pr-10">
              <MapPin className="h-3.5 w-3.5 mt-0.5 shrink-0" />
              {station.location}
            </p>
          </div>
          <div className="shrink-0 text-right">
            <p className="text-xs text-zinc-400 uppercase tracking-widest mb-0.5">AQI</p>
            <p className={`text-5xl font-bold tabular-nums leading-none ${style.textClass}`}>
              {pollutants.aqi}
            </p>
          </div>
        </div>
      </div>

      <Card className="shadow-none">
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-medium text-zinc-600 dark:text-zinc-400">
            Polutan saat ini
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {pollutantList.map((p) => (
              <div key={p.label} className="rounded-lg border border-zinc-100 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900 p-3 space-y-1">
                <p className="text-[10px] text-zinc-400 font-medium uppercase tracking-wider">{p.label}</p>
                <p className="text-lg font-semibold tabular-nums text-zinc-900 dark:text-zinc-50 leading-none">
                  {p.value ?? "—"}
                </p>
                <p className="text-[10px] text-zinc-400">{p.unit}</p>
              </div>
            ))}
          </div>
          <p className="mt-3 text-xs text-zinc-400">Terakhir diperbarui: {updatedAt}</p>
        </CardContent>
      </Card>
    </div>
  )
}
