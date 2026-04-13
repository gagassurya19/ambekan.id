"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { CartesianGrid, LabelList, Line, LineChart, XAxis } from "recharts";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/Card";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";
import {
  formatDashboardRangeCaption,
  formatDateQueryParam,
  parseDashboardRangeFromSearchParams,
} from "@/lib/helpers";

export const description = "A line chart with a label";

export type LineChartAveragePoint = { month: string; avgAqi: number };

const chartConfig = {
  avgAqi: {
    label: "avgAqi",
    color: "var(--chart-1)",
  },
} satisfies ChartConfig;

type LineApi = {
  success: boolean;
  data?: LineChartAveragePoint[];
};

export function ChartLineLabel() {
  const searchParams = useSearchParams();
  const range = parseDashboardRangeFromSearchParams(searchParams);
  const rangeCaption = formatDashboardRangeCaption(range.from, range.to);
  const query = `from=${formatDateQueryParam(range.from)}&to=${formatDateQueryParam(range.to)}`;

  const [data, setData] = useState<LineChartAveragePoint[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    fetch(`/api/dashboard/line-chart?${query}`)
      .then((res) => res.json())
      .then((json: LineApi) => {
        if (!cancelled && json.success && json.data) setData(json.data)
      })
      .catch(() => { if (!cancelled) setData([]) })
      .finally(() => { if (!cancelled) setLoading(false) })
    return () => { cancelled = true }
  }, [query])

  const chartData = data.length > 0 ? data : [{ month: loading ? "…" : "—", avgAqi: 0 }]

  return (
    <Card>
      <CardHeader>
        <CardTitle>Tren rata-rata AQI</CardTitle>
        <CardDescription>{rangeCaption}</CardDescription>
      </CardHeader>
      <CardContent>
        <ChartContainer config={chartConfig}>
          <LineChart
            accessibilityLayer
            data={chartData}
            margin={{
              top: 20,
              left: 12,
              right: 12,
            }}
          >
            <CartesianGrid vertical={false} />
            <XAxis
              dataKey="month"
              tickLine={false}
              axisLine={false}
              tickMargin={8}
              tickFormatter={(value) => value.slice(0, 3)}
            />
            <ChartTooltip
              cursor={false}
              content={<ChartTooltipContent indicator="line" />}
            />
            <Line
              dataKey="avgAqi"
              type="natural"
              stroke="var(--color-avgAqi)"
              strokeWidth={2}
              dot={{
                fill: "var(--color-avgAqi)",
              }}
              activeDot={{
                r: 6,
              }}
            >
              <LabelList
                position="top"
                offset={12}
                className="fill-foreground"
                fontSize={12}
              />
            </Line>
          </LineChart>
        </ChartContainer>
      </CardContent>
    </Card>
  );
}
