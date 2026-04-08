"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { Button } from "@/components/ui/Button";
import { categoryTone, formatAqiValue, formatRecordedAt } from "@/lib/waqi/helpers";

export type StationRow = {
  id: string;
  stationUid: number;
  stationName: string;
  aqiValue: number | null;
  category: string | null;
  source: string;
  recordedAt: string | null;
  lastSyncAt: string;
};

export function StationsTable({ rows }: { rows: StationRow[] }) {
  const router = useRouter();
  const [busyId, setBusyId] = useState<string | null>(null);

  async function remove(id: string) {
    if (!confirm("Hapus stasiun ini dan semua riwayat AQI-nya?")) return;
    setBusyId(id);
    try {
      const res = await fetch(`/api/stations/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Gagal menghapus");
      router.refresh();
    } catch {
      alert("Penghapusan gagal");
    } finally {
      setBusyId(null);
    }
  }

  if (rows.length === 0) {
    return (
      <p className="text-sm text-zinc-500 dark:text-zinc-400">
        Belum ada data. Jalankan sinkron atau tambah manual lewat{" "}
        <code className="rounded bg-zinc-100 px-1 dark:bg-zinc-900">POST /api/stations</code>.
      </p>
    );
  }

  return (
    <div className="overflow-x-auto rounded-lg border border-zinc-200 dark:border-zinc-800">
      <table className="min-w-full divide-y divide-zinc-200 text-sm dark:divide-zinc-800">
        <thead className="bg-zinc-50 text-left text-xs font-medium uppercase text-zinc-500 dark:bg-zinc-900 dark:text-zinc-400">
          <tr>
            <th className="px-4 py-3">Nama</th>
            <th className="px-4 py-3">UID</th>
            <th className="px-4 py-3">AQI</th>
            <th className="px-4 py-3">Kategori</th>
            <th className="px-4 py-3">Sumber</th>
            <th className="px-4 py-3">Dicatat</th>
            <th className="px-4 py-3" />
          </tr>
        </thead>
        <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800">
          {rows.map((row) => {
            const tone = row.category ? categoryTone(row.category) : null;
            return (
              <tr key={row.id} className="bg-white dark:bg-zinc-950">
                <td className="px-4 py-3 font-medium text-zinc-900 dark:text-zinc-50">
                  {row.stationName}
                </td>
                <td className="px-4 py-3 tabular-nums text-zinc-600 dark:text-zinc-300">
                  {row.stationUid}
                </td>
                <td className="px-4 py-3 tabular-nums text-zinc-700 dark:text-zinc-200">
                  {row.aqiValue != null ? formatAqiValue(row.aqiValue) : "—"}
                </td>
                <td className="px-4 py-3">
                  {row.category && tone ? (
                    <span
                      className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium ${tone.bg} ${tone.text}`}
                    >
                      {row.category}
                    </span>
                  ) : (
                    <span className="text-zinc-400">—</span>
                  )}
                </td>
                <td className="px-4 py-3 text-zinc-600 dark:text-zinc-300">{row.source}</td>
                <td className="px-4 py-3 text-zinc-600 dark:text-zinc-300">
                  {row.recordedAt ? formatRecordedAt(new Date(row.recordedAt)) : "—"}
                </td>
                <td className="px-4 py-3 text-right">
                  <Button
                    variant="danger"
                    className="px-3 py-1 text-xs"
                    disabled={busyId === row.id}
                    onClick={() => remove(row.id)}
                  >
                    Hapus
                  </Button>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
