"use client";

import { useSearchParams } from "next/navigation";
import { Pie, PieChart } from "recharts";
import { useEffect, useState } from "react";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/Card";
import {
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";
import {
  formatDashboardRangeCaption,
  formatDateQueryParam,
  parseDashboardRangeFromSearchParams,
} from "@/lib/helpers";

export const description = "A pie chart with a label";

export type PieCategoryPoint = {
  category: string;
  station: number;
  fill: string;
};

const chartConfig = {
  station: {
    label: "Station",
  },
  bagus: {
    label: "Bagus",
    color: "var(--chart-1)",
  },
  sedang: {
    label: "Sedang",
    color: "var(--chart-2)",
  },
  ts: {
    label: "Tidak Sehat",
    color: "var(--chart-3)",
  },
  sts: {
    label: "Sangat Tidak Sehat",
    color: "var(--chart-4)",
  },
} satisfies ChartConfig;

type PieApi = {
  success: boolean;
  data?: PieCategoryPoint[];
};

export function ChartPieLabel() {
  const searchParams = useSearchParams();
  const range = parseDashboardRangeFromSearchParams(searchParams);
  const rangeCaption = formatDashboardRangeCaption(range.from, range.to);
  const query = `from=${formatDateQueryParam(range.from)}&to=${formatDateQueryParam(range.to)}`;

  const [data, setData] = useState<PieCategoryPoint[]>([]);

  useEffect(() => {
    let cancelled = false;
    fetch(`/api/dashboard/pie-chart?${query}`)
      .then((res) => res.json())
      .then((json: PieApi) => {
        if (!cancelled && json.success && json.data) setData(json.data)
      })
      .catch(() => { if (!cancelled) setData([]) })
    return () => { cancelled = true }
  }, [query]);

  const chartData =
    data.length > 0
      ? data
      : [{ category: "bagus", station: 0, fill: "var(--color-bagus)" }];

  return (
    <Card className="flex flex-col">
      <CardHeader className="items-center pb-0">
        <CardTitle>Distribusi per kategori</CardTitle>
        <CardDescription>{rangeCaption}</CardDescription>
      </CardHeader>
      <CardContent className="flex-1 pb-0">
        <ChartContainer
          config={chartConfig}
          className="mx-auto aspect-square max-h-[250px] pb-0 [&_.recharts-pie-label-text]:fill-foreground"
        >
          <PieChart>
            <ChartTooltip content={<ChartTooltipContent hideLabel />} />
            <Pie data={chartData} dataKey="station" label nameKey="category" />
            <ChartLegend
              content={<ChartLegendContent nameKey="category" />}
              className="translate-y-10 flex-wrap gap-2 *:justify-center"
            />
          </PieChart>
        </ChartContainer>
      </CardContent>
    </Card>
  );
}
