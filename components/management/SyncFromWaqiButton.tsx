"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";

type SyncFromWaqiButtonProps = {
  onSynced?: () => void | Promise<void>;
};

type SyncResponse = {
  success?: boolean;
  recordsWritten?: number;
  error?: string;
};

export function SyncFromWaqiButton({ onSynced }: SyncFromWaqiButtonProps) {
  const [message, setMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSync = async () => {
    setMessage(null);
    setLoading(true);

    try {
      const response = await fetch("/api/sync", { method: "POST" });
      const data = (await response.json()) as SyncResponse;

      if (!response.ok || !data.success) {
        const errorMessage = data.error ?? "Gagal menghubungkan ke server.";
        throw new Error(errorMessage);
      }

      setMessage(`Sinkron selesai. Data baru: ${data.recordsWritten ?? 0}`);
      await onSynced?.();
    } catch (error: unknown) {
      if (error instanceof Error) {
        setMessage(`Gagal: ${error.message}`);
      } else {
        setMessage("Gagal: Terjadi kesalahan sistem");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-2">
      <Button
        disabled={loading}
        onClick={handleSync}>
        {loading ? "Menyinkronkan…" : "Sinkron dari WAQI"}
      </Button>
      {message && (
        <p className="text-sm text-zinc-600 dark:text-zinc-400">
          {message}
        </p>
      )}
    </div>
  );
}
