"use client";

import { useEffect, useState } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Cell,
  ResponsiveContainer,
} from "recharts";

import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/components/ui/card";
import {
  ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";
import { analyticsService, TopMovie } from "@/services";

export default function TopMovieCard() {
  const [movies, setMovies] = useState<TopMovie[]>([]);
  const [loading, setLoading] = useState(true);

  // Fetch dữ liệu
  useEffect(() => {
    analyticsService
      .getTopMovies(5)
      .then((res) => setMovies(res.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  // ChartConfig cho tooltip
  const chartConfig = {
    revenue: { label: "Revenue", color: "var(--chart-1)" },
  } satisfies ChartConfig;

  // Màu cho từng bar
  const barColors = [
    "var(--chart-1)",
    "var(--chart-2)",
    "var(--chart-3)",
    "var(--chart-4)",
    "var(--chart-5)",
  ];
  const data = movies.map((m, i) => ({
    ...m,
    fill: barColors[i] ?? barColors[0],
  }));

  return (
    <Card className="bg-white  dark:bg-slate-800 text-slate-900 dark:text-white border dark:border-slate-700 shadow-lg p-6 rounded-2xl w-full">
      {/* Header */}
      <CardHeader>
        <CardTitle className="text-slate-900 dark:text-white flex items-center justify-between">
          <span className="text-2xl font-bold tracking-wide">
            Top Selling Movie{" "}
          </span>
        </CardTitle>
        <CardDescription>22 - 28 July, 2025</CardDescription>
      </CardHeader>

      {/* Content */}
      <CardContent className="p-0">
        {loading ? (
          <div className="h-60 flex items-center justify-center">
            <span className="text-sm text-muted-foreground">Loading...</span>
          </div>
        ) : (
          <ChartContainer
            config={chartConfig}
            className="w-full h-[300px] overflow-visible"
          >
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={data}
                layout="vertical"
                margin={{ top: 0, right: 40, left: 0, bottom: 0 }}
              >
                <YAxis
                  dataKey="movie_name_english"
                  type="category"
                  axisLine={false}
                  tickLine={false}
                  width={200}
                  tick={{ fontSize: 14, fontWeight: 600 }}
                />
                <XAxis type="number" dataKey="revenue" hide />
                <ChartTooltip
                  cursor={false}
                  content={<ChartTooltipContent hideLabel />}
                />
                <Bar dataKey="revenue" radius={8}>
                  {data.map((entry) => (
                    <Cell key={entry.movie_id} fill={entry.fill} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </ChartContainer>
        )}
      </CardContent>
    </Card>
  );
}
