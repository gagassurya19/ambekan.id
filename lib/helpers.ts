import {
  addDays,
  endOfDay,
  format,
  isValid,
  parseISO,
  startOfDay,
} from "date-fns";

type DashboardRange = { from: Date; to: Date };

function getDefaultDashboardRange(now = new Date()): DashboardRange {
  const y = now.getFullYear();
  const from = startOfDay(new Date(y, 2, 10));
  const to = endOfDay(addDays(new Date(y, 2, 20), 20));
  return { from, to };
}

export function parseDashboardRange(fromText?: string | null, toText?: string | null): DashboardRange {
  if (fromText && toText) {
    const from = parseISO(fromText);
    const to = parseISO(toText);
    if (isValid(from) && isValid(to) && from.getTime() <= to.getTime()) {
      return { from: startOfDay(from), to: endOfDay(to) };
    }
  }
  return getDefaultDashboardRange();
}

export function parseDashboardRangeFromSearchParams(searchParams: URLSearchParams): DashboardRange {
  return parseDashboardRange(searchParams.get("from"), searchParams.get("to"));
}

export function formatDateQueryParam(d: Date): string {
  return format(d, "yyyy-MM-dd");
}

export function formatDashboardRangeCaption(from: Date, to: Date): string {
  return `${format(from, "LLL dd, y")} – ${format(to, "LLL dd, y")}`;
}

type AqiLevel = "good" | "moderate" | "unhealthy" | "veryUnhealthy";

type AqiVisualOptions = {
  goodLabel?: string;
};

export function getAqiLevel(aqi: number): AqiLevel {
  if (aqi <= 50) return "good";
  if (aqi <= 100) return "moderate";
  if (aqi <= 200) return "unhealthy";
  return "veryUnhealthy";
}

export function getAqiVisual(aqi: number, options: AqiVisualOptions = {}) {
  const level = getAqiLevel(aqi);
  const goodLabel = options.goodLabel ?? "Sehat";

  const styleByLevel: Record<AqiLevel, { label: string; accentClass: string; textClass: string; badgeClass: string; lineColor: string }> = {
    good: {
      label: goodLabel,
      accentClass: "bg-emerald-500",
      textClass: "text-emerald-600 dark:text-emerald-400",
      badgeClass: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20",
      lineColor: "#10b981",
    },
    moderate: {
      label: "Sedang",
      accentClass: "bg-amber-500",
      textClass: "text-amber-600 dark:text-amber-400",
      badgeClass: "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20",
      lineColor: "#f59e0b",
    },
    unhealthy: {
      label: "Tidak Sehat",
      accentClass: "bg-rose-500",
      textClass: "text-rose-600 dark:text-rose-400",
      badgeClass: "bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/20",
      lineColor: "#f43f5e",
    },
    veryUnhealthy: {
      label: "Sangat Tidak Sehat",
      accentClass: "bg-purple-500",
      textClass: "text-purple-600 dark:text-purple-400",
      badgeClass: "bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/20",
      lineColor: "#a855f7",
    },
  };

  return styleByLevel[level];
}
