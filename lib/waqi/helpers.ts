const DATE_FMT = new Intl.DateTimeFormat("id-ID", {
  dateStyle: "medium",
  timeStyle: "short",
});

/** Tanggal kalender UTC (00:00) — dipakai sebagai bagian dari unik (stasiun + hari). */
export function utcRecordDate(d: Date): Date {
  return new Date(
    Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate(), 0, 0, 0, 0)
  );
}

/** Kategori AQI (selaras dengan logika WAQI / seed). */
export function categoryFromAqi(aqi: number): string {
  if (aqi > 200) return "Sangat Tidak Sehat";
  if (aqi > 100) return "Tidak Sehat";
  if (aqi > 50) return "Sedang";
  return "Bagus";
}

/** Format tanggal/waktu untuk UI (Bahasa Indonesia locale). */
export function formatRecordedAt(date: Date): string {
  return DATE_FMT.format(date);
}

/** Label singkat AQI untuk tabel / ringkasan. */
export function formatAqiValue(value: number): string {
  return `${value} AQI`;
}

/** Warna tailwind untuk badge kategori (ringkas). */
export function categoryTone(category: string): {
  bg: string;
  text: string;
} {
  const c = category.toLowerCase();
  if (c.includes("sangat")) return { bg: "bg-rose-100", text: "text-rose-900" };
  if (c.includes("tidak sehat") && !c.includes("sangat"))
    return { bg: "bg-orange-100", text: "text-orange-900" };
  if (c.includes("sedang")) return { bg: "bg-amber-100", text: "text-amber-900" };
  return { bg: "bg-emerald-100", text: "text-emerald-900" };
}
