"use client"

import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts"
import { HistoryRecord } from "@/lib/types"
import { getAqiVisual } from "@/lib/helpers"

type Props = {
  records: HistoryRecord[]
}

function formatDate(dateStr: string) {
  return new Date(dateStr).toLocaleDateString("id-ID", {
    month: "short",
    day: "numeric",
  })
}

export function AqiHistoryChart({ records }: Props) {
  if (records.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-48 gap-2">
        <p className="text-sm text-zinc-500 font-medium">Belum ada data historis</p>
        <p className="text-xs text-zinc-400 text-center max-w-xs">
          Data AQI akan muncul setelah stasiun ini disinkronkan ke database.
        </p>
      </div>
    )
  }

  const chartData = records.map((r) => ({
    date: formatDate(r.recordedAt),
    aqi: r.aqiValue,
  }))

  const lastAqi = records[records.length - 1]?.aqiValue ?? 0
  const lineColor = getAqiVisual(lastAqi).lineColor

  return (
    <ResponsiveContainer width="100%" height={220}>
      <LineChart data={chartData} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#f4f4f5" vertical={false} />
        <XAxis
          dataKey="date"
          tick={{ fontSize: 10, fill: "#a1a1aa" }}
          tickLine={false}
          axisLine={false}
          interval="preserveStartEnd"
        />
        <YAxis
          tick={{ fontSize: 10, fill: "#a1a1aa" }}
          tickLine={false}
          axisLine={false}
          width={40}
        />
        <Tooltip
          contentStyle={{
            fontSize: 12,
            borderRadius: 8,
            border: "1px solid #e4e4e7",
            boxShadow: "0 1px 4px rgba(0,0,0,0.06)",
          }}
          formatter={(value) => [value, "AQI"]}
          labelStyle={{ color: "#71717a", marginBottom: 2 }}
        />
        <Line
          type="monotone"
          dataKey="aqi"
          stroke={lineColor}
          strokeWidth={2}
          dot={false}
          activeDot={{ r: 4, fill: lineColor }}
        />
      </LineChart>
    </ResponsiveContainer>
  )
}
