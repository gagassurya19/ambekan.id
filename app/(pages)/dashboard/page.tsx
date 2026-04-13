import { Suspense } from "react";
import { ChartLineLabel } from "@/components/dashboard/LineChartAverageAQI";
import { ChartPieLabel } from "@/components/dashboard/PieChartCategory";
import { DatePickerWithRange } from "@/components/dashboard/RangeDatePicker";
import { SummaryCards } from "@/components/dashboard/SummaryCards";
import CardLocationExplorer from "@/components/dashboard/CardLocationList";

function DashboardMainFallback() {
  return (
    <div className="space-y-4">
      <div className="h-32 animate-pulse rounded-lg bg-zinc-100 dark:bg-zinc-900" />
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="h-[280px] rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50/50 dark:bg-zinc-900/30 animate-pulse" />
        <div className="h-[280px] rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50/50 dark:bg-zinc-900/30 animate-pulse" />
      </div>
    </div>
  );  
}

export default function DashboardPage() {
  return (
    <div className="space-y-4">
      <Suspense fallback={<DashboardMainFallback />}>
        <SummaryCards toolbar={<DatePickerWithRange />}/>
        <div className="grid gap-4 lg:grid-cols-2">
          <ChartLineLabel />
          <ChartPieLabel />
        </div>
      </Suspense>
      <CardLocationExplorer />
    </div>
  );
}
