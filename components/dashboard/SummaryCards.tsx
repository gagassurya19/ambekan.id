"use client";

import { useState, useEffect, ReactNode } from "react";
import { useSearchParams } from "next/navigation";
import { Building2, Activity, TrendingUp, TrendingDown } from "lucide-react";
import { formatDateQueryParam, parseDashboardRangeFromSearchParams } from "@/lib/helpers";

type DashboardStats = {
  totalStations: number;
  avgAqi: number;
  highestAqi: number;
  lowestAqi: number;
  lastSyncLabel: string;
};

export function SummaryCards({ toolbar }: { toolbar?: ReactNode }) {
  const searchParams = useSearchParams();
  const range = parseDashboardRangeFromSearchParams(searchParams);
  const query = `from=${formatDateQueryParam(range.from)}&to=${formatDateQueryParam(range.to)}`;

  const [stats, setStats] = useState<DashboardStats | undefined>(undefined);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    fetch(`/api/dashboard/stats?${query}`)
      .then((res) => res.json())
      .then((res) => {
        if (!cancelled && res.success) setStats(res.stats)
      })
      .catch(() => { if (!cancelled) setStats(undefined) })
      .finally(() => { if (!cancelled) setLoading(false) })
    return () => { cancelled = true }
  }, [query]);

  const items = [
    {
      label: "Total Stasiun",
      value: stats ? String(stats.totalStations) : loading ? null : "—",
      icon: Building2,
      iconColor: "text-amber-500",
    },
    {
      label: "Rata-rata AQI",
      value: stats ? Math.round(stats.avgAqi) : loading ? null : "—",
      icon: Activity,
      iconColor: "text-amber-500",
    },
    {
      label: "AQI Tertinggi",
      value: stats ? Math.round(stats.highestAqi) : loading ? null : "—",
      icon: TrendingUp,
      iconColor: "text-emerald-500",
    },
    {
      label: "AQI Terendah",
      value: stats ? Math.round(stats.lowestAqi) : loading ? null : "—",
      icon: TrendingDown,
      iconColor: "text-rose-500",
    },
  ];

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <p className="text-xs text-zinc-400 dark:text-zinc-500">
          Sinkronisasi terakhir:{" "}
          <span className="text-zinc-600 dark:text-zinc-300">
            {loading ? "…" : (stats?.lastSyncLabel ?? "Belum ada log")}
          </span>
        </p>
        {toolbar !== undefined && (
          <div className="flex flex-wrap items-center gap-2">
            {toolbar}
          </div>
        )}
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {items.map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.label}
              className="rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 p-4 space-y-3"
            >
              <div className="flex items-center justify-between">
                <p className="text-xs text-zinc-500 dark:text-zinc-400">
                  {item.label}
                </p>
                <Icon className={`h-3.5 w-3.5 ${item.iconColor}`} />
              </div>
              {item.value === null ? (
                <div className="h-7 w-16 rounded bg-zinc-100 dark:bg-zinc-800 animate-pulse" />
              ) : (
                <p className="text-2xl font-semibold tabular-nums text-zinc-900 dark:text-zinc-50 leading-none">
                  {item.value}
                </p>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
