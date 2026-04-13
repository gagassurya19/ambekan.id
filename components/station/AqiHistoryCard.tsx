"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card"
import { AqiHistoryChart } from "@/components/station/AqiHistoryChart"
import { HistoryRecord } from "@/lib/types"

export function AqiHistoryCard({ id }: { id: string }) {
  const [records, setRecords] = useState<HistoryRecord[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    fetch(`/api/station/${id}/history`)
      .then((res) => res.json())
      .then((json: { success: boolean; records: HistoryRecord[] }) => {
        if (!cancelled && json.success) setRecords(json.records)
      })
      .catch(() => { if (!cancelled) setRecords([]) })
      .finally(() => { if (!cancelled) setLoading(false) })
    return () => { cancelled = true }
  }, [id])

  return (
    <Card className="shadow-none">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-sm font-medium text-zinc-600 dark:text-zinc-400">
            Histori AQI
          </CardTitle>
          {!loading && records.length > 0 && (
            <span className="text-xs text-zinc-400">{records.length} data</span>
          )}
        </div>
      </CardHeader>
      <CardContent>
        {loading ? (
          <div className="h-[220px] rounded-lg bg-zinc-50 dark:bg-zinc-900 animate-pulse" />
        ) : (
          <AqiHistoryChart records={records} />
        )}
      </CardContent>
    </Card>
  )
}
