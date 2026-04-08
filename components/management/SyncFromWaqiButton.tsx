"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

import { syncFromWaqiAction } from "@/app/(dashboard)/management/actions";
import { Button } from "@/components/ui/Button";

export function SyncFromWaqiButton() {
  const router = useRouter();
  const [message, setMessage] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  return (
    <div className="space-y-2">
      <Button
        disabled={pending}
        onClick={() => {
          setMessage(null);
          startTransition(async () => {
            const res = await syncFromWaqiAction();
            if (res.ok) {
              setMessage(
                `Berhasil: ${res.recordsWritten} rekaman AQI ditambahkan (${res.durationMs} ms)`
              );
              router.refresh();
            } else {
              setMessage(res.message);
            }
          });
        }}
      >
        {pending ? "Menyinkronkan…" : "Sinkron dari WAQI"}
      </Button>
      {message ? (
        <p className="text-sm text-zinc-600 dark:text-zinc-400">{message}</p>
      ) : null}
    </div>
  );
}
