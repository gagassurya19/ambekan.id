"use client";

import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import Link from "next/link";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Badge } from "@/components/ui/badge";
import { SyncFromWaqiButton } from "@/components/management/SyncFromWaqiButton";
import { ArrowDownIcon, ArrowDownUpIcon, ArrowUpIcon, ExternalLinkIcon, SearchIcon } from "lucide-react";

type ManagementApiResponse = {
  success: boolean;
  data?: Array<{
    station: {
      id: string;
      stationUid: number;
      name: string;
      source: "API" | "MANUAL";
      latitude?: number;
      longitude?: number;
      lastSyncAt: string;
    };
    latestRecord: {
      aqiValue: number;
      category: string;
      recordedAt: string;
    } | null;
  }>;
  total?: number;
  page?: number;
  pageSize?: number;
  sortBy?: SortKey;
  sortDir?: SortDirection;
  q?: string;
  error?: string;
};
type StationRow = NonNullable<ManagementApiResponse["data"]>[number];
type StationRows = StationRow[];

type SyncLog = {
  id: number;
  status: string;
  dataCount: number;
  executedAt: string;
  err: string | null;
};

type SyncLogsApiResponse = {
  success: boolean;
  logsData?: SyncLog[];
  error?: string;
};

type StationFormState = {
  stationUid: string;
  name: string;
  latitude: string;
  longitude: string;
};

type SortKey = "name" | "stationUid" | "aqiValue" | "category" | "source" | "lastSyncAt";
type SortDirection = "asc" | "desc";

const STATION_PAGE_SIZE = 10;

const INITIAL_FORM: StationFormState = {
  stationUid: "",
  name: "",
  latitude: "",
  longitude: "",
};

export default function ManagementClient() {
  const [stations, setStations] = useState<StationRows>([]);
  const [logs, setLogs] = useState<SyncLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [form, setForm] = useState<StationFormState>(INITIAL_FORM);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [searchInput, setSearchInput] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [sortKey, setSortKey] = useState<SortKey>("name");
  const [sortDirection, setSortDirection] = useState<SortDirection>("asc");
  const [totalStations, setTotalStations] = useState(0);

  const isEditing = editingId !== null;

  async function reloadStations() {
    setLoading(true);
    setError(null);

    try {
      const params = new URLSearchParams({
        page: String(currentPage),
        pageSize: String(STATION_PAGE_SIZE),
        sortBy: sortKey,
        sortDir: sortDirection,
      });
      if (searchTerm.trim()) params.set("q", searchTerm.trim());

      const response = await fetch(`/api/management?${params.toString()}`);
      const managementJson = (await response.json()) as ManagementApiResponse;

      if (!response.ok || !managementJson.success) {
        throw new Error(managementJson.error ?? "Terjadi kesalahan saat memuat data");
      }

      setStations(managementJson.data ?? []);
      setTotalStations(managementJson.total ?? 0);
    } catch (err: unknown) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError("Terjadi kesalahan saat memuat data");
      }
      setStations([]);
      setTotalStations(0);
    } finally {
      setLoading(false);
    }
  }

  async function reloadLogs() {
    try {
      const response = await fetch("/api/sync/logs");
      const logsJson = (await response.json()) as SyncLogsApiResponse;
      if (!response.ok || !logsJson.success) {
        throw new Error(logsJson.error ?? "Gagal memuat log sinkron");
      }
      setLogs(logsJson.logsData ?? []);
    } catch {
      setLogs([]);
    }
  }

  useEffect(() => {
    void reloadStations();
  }, [currentPage, searchTerm, sortDirection, sortKey]);

  useEffect(() => {
    void reloadLogs();
  }, []);

  const totalPages = Math.max(1, Math.ceil(totalStations / STATION_PAGE_SIZE));

  function resetForm() {
    setForm(INITIAL_FORM);
    setEditingId(null);
    setSubmitError(null);
  }

  function toggleSort(key: SortKey) {
    setCurrentPage(1);
    if (sortKey === key) {
      setSortDirection((prevDir) => (prevDir === "asc" ? "desc" : "asc"));
      return;
    }
    setSortKey(key);
    setSortDirection("asc");
  }

  function sortIndicator(key: SortKey) {
    if (sortKey !== key) return <ArrowDownUpIcon className="w-3 h-3" />;
    return sortDirection === "asc" ? <ArrowUpIcon className="w-3 h-3" /> : <ArrowDownIcon className="w-3 h-3" />;
  }

  function handleSearchSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setCurrentPage(1);
    setSearchTerm(searchInput.trim());
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSubmitError(null);
    setSaving(true);

    try {
      const payload = {
        name: form.name,
        latitude: Number(form.latitude),
        longitude: Number(form.longitude),
      };

      const endpoint = isEditing ? `/api/management/${editingId}` : "/api/management";
      const method = isEditing ? "PATCH" : "POST";
      const body = isEditing
        ? payload
        : { ...payload, stationUid: Number(form.stationUid) };

      const response = await fetch(endpoint, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const json = (await response.json()) as { success?: boolean; error?: string };

      if (!response.ok || !json.success) {
        throw new Error(json.error ?? "Gagal menyimpan data stasiun");
      }

      resetForm();
      await reloadStations();
    } catch (err: unknown) {
      if (err instanceof Error) {
        setSubmitError(err.message);
      } else {
        setSubmitError("Gagal menyimpan data stasiun");
      }
    } finally {
      setSaving(false);
    }
  }

  function handleEdit(stationRow: StationRow) {
    setEditingId(stationRow.station.id);
    setForm({
      stationUid: String(stationRow.station.stationUid),
      name: stationRow.station.name,
      latitude: stationRow.station.latitude != null ? String(stationRow.station.latitude) : "",
      longitude: stationRow.station.longitude != null ? String(stationRow.station.longitude) : "",
    });
    setSubmitError(null);
  }

  async function handleDelete(id: string) {
    if (!confirm("Hapus stasiun ini beserta riwayat AQI-nya?")) return;
    setDeletingId(id);
    try {
      const response = await fetch(`/api/management/${id}`, { method: "DELETE" });
      const json = (await response.json()) as { success?: boolean; error?: string };
      if (!response.ok || !json.success) {
        throw new Error(json.error ?? "Gagal menghapus data stasiun");
      }

      if (editingId === id) resetForm();
      await reloadStations();
    } catch (err: unknown) {
      if (err instanceof Error) {
        alert(err.message);
      } else {
        alert("Gagal menghapus data stasiun");
      }
    } finally {
      setDeletingId(null);
    }
  }

  function categoryBadge(category: string | null) {
    if (!category) return <span className="text-zinc-400">—</span>;
    const lowered = category.toLowerCase();
    if (lowered.includes("bagus")) return <Badge className="bg-emerald-500/10 text-emerald-600">{category}</Badge>;
    if (lowered.includes("sedang")) return <Badge className="bg-amber-500/10 text-amber-600">{category}</Badge>;
    if (lowered.includes("sangat")) return <Badge className="bg-purple-500/10 text-purple-600">{category}</Badge>;
    return <Badge className="bg-rose-500/10 text-rose-600">{category}</Badge>;
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Sinkron WAQI</CardTitle>
          <CardDescription>
            Jalankan sinkron untuk menambah data AQI terbaru, lalu cek hasilnya di tabel log.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <SyncFromWaqiButton
            onSynced={async () => {
              await reloadStations();
              await reloadLogs();
            }}
          />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>{isEditing ? "Edit stasiun" : "Tambah stasiun"}</CardTitle>
          <CardDescription>
            CRUD stasiun manual/API menggunakan endpoint manajemen terbaru.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="grid gap-3 md:grid-cols-2">
            <Input
              placeholder="Station UID"
              value={form.stationUid}
              onChange={(e) => setForm((prev) => ({ ...prev, stationUid: e.target.value }))}
              disabled={isEditing}
              required
            />
            <Input
              placeholder="Nama stasiun"
              value={form.name}
              onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))}
              required
            />
            <Input
              placeholder="Latitude"
              value={form.latitude}
              onChange={(e) => setForm((prev) => ({ ...prev, latitude: e.target.value }))}
              required
            />
            <Input
              placeholder="Longitude"
              value={form.longitude}
              onChange={(e) => setForm((prev) => ({ ...prev, longitude: e.target.value }))}
              required
            />
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              Sumber stasiun dari input manajemen akan disimpan sebagai <b>MANUAL</b>.
            </p>
            <div className="flex items-center gap-2 md:col-span-2">
              <Button type="submit" disabled={saving}>
                {saving ? "Menyimpan..." : isEditing ? "Update stasiun" : "Tambah stasiun"}
              </Button>
              {isEditing && (
                <Button type="button" variant="outline" onClick={resetForm}>
                  Batal
                </Button>
              )}
            </div>
          </form>
          {submitError && (
            <p className="mt-3 text-sm text-rose-600 dark:text-rose-400">{submitError}</p>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Data stasiun ({totalStations})</CardTitle>
          <CardDescription>Kelola data stasiun dan cek rekaman AQI terakhir.</CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <p className="text-sm text-zinc-500">Memuat data stasiun...</p>
          ) : error ? (
            <p className="text-sm text-rose-600 dark:text-rose-400">{error}</p>
          ) : stations.length === 0 ? (
            <p className="text-sm text-zinc-500">Belum ada data stasiun.</p>
          ) : (
            <div className="space-y-3">
              <form
                onSubmit={handleSearchSubmit}
                className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex w-full gap-2 sm:max-w-md">
                  <Input
                    value={searchInput}
                    onChange={(e) => setSearchInput(e.target.value)}
                    placeholder="Cari nama stasiun, UID, kategori, sumber..."
                    className="w-full"
                  />
                  <Button type="submit" variant="secondary">
                    <SearchIcon className="w-3 h-3" />
                    Cari
                  </Button>
                </div>
                <p className="text-xs text-zinc-500 dark:text-zinc-400">
                  Halaman {currentPage}/{totalPages} • Total {totalStations}
                </p>
              </form>

              <div className="overflow-x-auto rounded-lg border border-zinc-200 dark:border-zinc-800">
                <table className="min-w-full divide-y divide-zinc-200 text-sm dark:divide-zinc-800">
                  <thead className="bg-zinc-50 text-left text-xs uppercase text-zinc-500 dark:bg-zinc-900 dark:text-zinc-400">
                    <tr>
                      <th className="px-3 py-2">
                        <button type="button" onClick={() => toggleSort("name")} className="inline-flex items-center gap-1">
                          Nama <span>{sortIndicator("name")}</span>
                        </button>
                      </th>
                      <th className="px-3 py-2">
                        <button type="button" onClick={() => toggleSort("stationUid")} className="inline-flex items-center gap-1">
                          UID <span>{sortIndicator("stationUid")}</span>
                        </button>
                      </th>
                      <th className="px-3 py-2">
                        <button type="button" onClick={() => toggleSort("aqiValue")} className="inline-flex items-center gap-1">
                          AQI <span>{sortIndicator("aqiValue")}</span>
                        </button>
                      </th>
                      <th className="px-3 py-2">
                        <button type="button" onClick={() => toggleSort("category")} className="inline-flex items-center gap-1">
                          Kategori <span>{sortIndicator("category")}</span>
                        </button>
                      </th>
                      <th className="px-3 py-2">
                        <button type="button" onClick={() => toggleSort("source")} className="inline-flex items-center gap-1">
                          Sumber <span>{sortIndicator("source")}</span>
                        </button>
                      </th>
                      <th className="px-3 py-2">
                        <button type="button" onClick={() => toggleSort("lastSyncAt")} className="inline-flex items-center gap-1">
                          Updated <span>{sortIndicator("lastSyncAt")}</span>
                        </button>
                      </th>
                      <th className="px-3 py-2 text-right">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800">
                    {stations.map((row) => (
                      <tr key={row.station.id} className="bg-white dark:bg-zinc-950">
                        <td className="px-3 py-2 font-medium text-zinc-900 dark:text-zinc-100">
                          {row.station.name}
                        </td>
                        <td className="px-3 py-2 tabular-nums">
                          <div className="inline-flex items-center gap-2">
                            <span>{row.station.stationUid}</span>
                            <Link
                              href={`/station/${row.station.stationUid}`}
                              className="text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
                              title={`Buka detail stasiun ${row.station.stationUid}`}
                            >
                              <ExternalLinkIcon className="h-2.5 w-2.5" />
                            </Link>
                          </div>
                        </td>
                        <td className="px-3 py-2 tabular-nums">
                          {row.latestRecord?.aqiValue ?? "—"}
                        </td>
                        <td className="px-3 py-2">{categoryBadge(row.latestRecord?.category ?? null)}</td>
                        <td className="px-3 py-2">{row.station.source}</td>
                        <td className="px-3 py-2 text-zinc-600 dark:text-zinc-400">
                          {new Date(row.station.lastSyncAt).toLocaleString()}
                        </td>
                        <td className="px-3 py-2">
                          <div className="flex justify-end gap-2">
                            <Button size="sm" variant="outline" onClick={() => handleEdit(row)}>
                              Edit
                            </Button>
                            <Button
                              size="sm"
                              variant="destructive"
                              disabled={deletingId === row.station.id}
                              onClick={() => handleDelete(row.station.id)}
                            >
                              {deletingId === row.station.id ? "Menghapus..." : "Hapus"}
                            </Button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="flex items-center justify-end gap-2">
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  disabled={currentPage <= 1}
                  onClick={() => setCurrentPage((prev) => Math.max(1, prev - 1))}
                >
                  Sebelumnya
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  disabled={currentPage >= totalPages}
                  onClick={() => setCurrentPage((prev) => Math.min(totalPages, prev + 1))}
                >
                  Berikutnya
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Log sinkron ({logs.length})</CardTitle>
          <CardDescription>Riwayat eksekusi sinkronisasi terbaru.</CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <p className="text-sm text-zinc-500">Memuat log sinkron...</p>
          ) : logs.length === 0 ? (
            <p className="text-sm text-zinc-500">Belum ada log sinkron.</p>
          ) : (
            <div className="overflow-x-auto rounded-lg border border-zinc-200 dark:border-zinc-800">
              <table className="min-w-full divide-y divide-zinc-200 text-sm dark:divide-zinc-800">
                <thead className="bg-zinc-50 text-left text-xs uppercase text-zinc-500 dark:bg-zinc-900 dark:text-zinc-400">
                  <tr>
                    <th className="px-3 py-2">Waktu</th>
                    <th className="px-3 py-2">Status</th>
                    <th className="px-3 py-2">Data baru</th>
                    <th className="px-3 py-2">Error</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800">
                  {logs.map((log) => (
                    <tr key={log.id} className="bg-white dark:bg-zinc-950">
                      <td className="px-3 py-2 text-zinc-600 dark:text-zinc-400">
                        {new Date(log.executedAt).toLocaleString()}
                      </td>
                      <td className="px-3 py-2">
                        <Badge
                          className={log.status === "SUCCESS"
                            ? "bg-emerald-500/10 text-emerald-600"
                            : "bg-rose-500/10 text-rose-600"}
                        >
                          {log.status}
                        </Badge>
                      </td>
                      <td className="px-3 py-2 tabular-nums">{log.dataCount}</td>
                      <td className="px-3 py-2 text-zinc-600 dark:text-zinc-400">
                        {log.err ?? "—"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
