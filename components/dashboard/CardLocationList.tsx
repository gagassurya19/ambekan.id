"use client"

import { useEffect, useState } from "react"
import { Search } from "lucide-react"
import Link from "next/link"
import { Button } from "@/components/ui/Button"
import { Input } from "@/components/ui/Input"
import { getAqiVisual } from "@/lib/helpers"

type StationItem = {
  id: string;
  name: string;
  aqi: number;
  updatedLabel: string;
};

export default function CardLocationExplorer() {
  const [items, setItems] = useState<StationItem[]>([])
  const [total, setTotal] = useState(0)
  const [lastPageLoaded, setLastPageLoaded] = useState(0)
  const [filterQuery, setFilterQuery] = useState("")
  const [inputValue, setInputValue] = useState("")
  const [loading, setLoading] = useState(true)

  const getAqiStatus = (aqi: number) => getAqiVisual(aqi, { goodLabel: "Baik" })

  function fetchStationsPage(page: number, q: string, mode: "replace" | "append") {
    setLoading(true)
    const params = new URLSearchParams({ page: String(page) })
    if (q.trim().length > 0) {
      params.set("q", q.trim())
    }

    return fetch(`/api/dashboard/stations?${params.toString()}`)
      .then((res) => res.json().then((data) => ({ res, data })))
      .then(({ res, data }) => {
        if (!res.ok || !data.success) {
          throw new Error(data.success ? "Gagal memuat lokasi" : data.error)
        }
        if (mode === "replace") {
          setItems(data.items)
          setLastPageLoaded(page)
        } else {
          setItems((prev) => [...prev, ...data.items])
          setLastPageLoaded(page)
        }
        setTotal(data.total)
      })
      .catch(() => {
        if (mode === "replace") {
          setItems([])
          setTotal(0)
          setLastPageLoaded(0)
        }
      })
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    void fetchStationsPage(1, "", "replace")
  }, [])

  function handleSearchSubmit(e: any) {
    e.preventDefault()
    const q = inputValue.trim()
    setFilterQuery(q)
    void fetchStationsPage(1, q, "replace")
  }

  const canLoadMore = items.length > 0 && items.length < total

  function handleLoadMore() {
    if (!canLoadMore || loading) return
    void fetchStationsPage(lastPageLoaded + 1, filterQuery, "append")
  }

  const end = items.length

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-6">

      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-2xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
            Kualitas Udara
          </h1>
          <p className="text-sm text-zinc-500 dark:text-zinc-400">
            Temukan lokasimu dan cek kualitas udaranya
          </p>
        </div>

        <form onSubmit={handleSearchSubmit} className="relative w-full sm:w-72">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-zinc-400 pointer-events-none" />
          <Input
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            placeholder="Cari lokasi..."
            className="pl-9 h-9 text-sm bg-white dark:bg-zinc-950 border-zinc-200 dark:border-zinc-800"
          />
        </form>
      </div>

      {!loading && total > 0 && (
        <p className="text-xs text-zinc-400 dark:text-zinc-500">
          Menampilkan {end} dari {total} lokasi
        </p>
      )}

      {loading && items.length === 0 ? (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <div
              key={i}
              className="rounded-lg border border-zinc-100 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900 h-28 animate-pulse"
            />
          ))}
        </div>
      ) : items.length === 0 ? (
        <div className="py-20 text-center text-sm text-zinc-400 dark:text-zinc-500">
          Tidak ada lokasi ditemukan.
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {items.map((loc) => {
            const status = getAqiStatus(loc.aqi)
            return (
              <Link href={`/station/${loc.id}`} key={loc.id}>
                <div className="group relative overflow-hidden rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 hover:border-zinc-300 dark:hover:border-zinc-700 hover:shadow-sm transition-all duration-150 p-4">
                  <div className={`absolute top-0 left-0 right-0 h-0.5 ${status.accentClass}`} />

                  <p className="text-xs text-zinc-500 dark:text-zinc-400 truncate mb-3 group-hover:text-zinc-700 dark:group-hover:text-zinc-300 transition-colors">
                    {loc.name}
                  </p>

                  <div className="flex items-end justify-between gap-2">
                    <div>
                      <span className="text-3xl font-bold tabular-nums text-zinc-900 dark:text-zinc-50 leading-none">
                        {loc.aqi}
                      </span>
                      <p className={`text-xs font-medium mt-1 ${status.textClass}`}>
                        {status.label}
                      </p>
                    </div>
                    <p className="text-[11px] text-zinc-400 dark:text-zinc-600 text-right leading-snug">
                      {loc.updatedLabel}
                    </p>
                  </div>
                </div>
              </Link>
            )
          })}
        </div>
      )}

      {canLoadMore && (
        <div className="flex justify-center pt-2">
          <Button
            type="button"
            variant="outline"
            disabled={loading}
            onClick={handleLoadMore}
            className="h-8 px-6 text-xs rounded-full border-zinc-200 dark:border-zinc-800 text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-50 dark:hover:bg-zinc-900"
          >
            {loading ? "Memuat…" : "Muat lebih banyak"}
          </Button>
        </div>
      )}

    </div>
  )
}
