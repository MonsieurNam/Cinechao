import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";
import type { TicketSummary } from "@/services/analytics";
import React from "react";
import { Bar, BarChart, CartesianGrid, XAxis } from "recharts";

interface TicketCardProps {
  data: TicketSummary | null;
  chartData: Array<{ day: string; tickets: number }>;
}

const TicketCard: React.FC<TicketCardProps> = ({ data, chartData }) => {
  const chartConfig = {
    tickets: {
      label: "Tickets",
      color: "var(--chart-1)",
    },
  } satisfies ChartConfig;

  return (
    <Card className="bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-lg overflow-hidden border dark:border-slate-700">
      <CardHeader className="pb-3">
        <CardTitle className="text-slate-900 dark:text-white flex items-center justify-between text-xl font-bold">
          <span className="font-bold text-2xl">Ticket</span>
          <span className="text-4xl font-bold text-slate-900 dark:text-white">
            {(data?.this_week.count || 0).toLocaleString()}
          </span>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {/* Chart */}
        <div className="h-32">
          <ChartContainer config={chartConfig}>
            <BarChart accessibilityLayer data={chartData}>
              <CartesianGrid
                vertical={false}
                stroke="rgba(0,0,0,0.1) dark:rgba(255,255,255,0.1)"
                strokeDasharray="2 2"
              />
              <XAxis
                dataKey="day"
                tickLine={false}
                tickMargin={6}
                axisLine={false}
                tick={{
                  fill: "rgba(0,0,0,0.7) dark:rgba(255,255,255,0.7)",
                  fontSize: 11,
                  fontWeight: 500,
                }}
              />
              <ChartTooltip
                cursor={false}
                content={<ChartTooltipContent hideLabel />}
              />
              <Bar
                dataKey="tickets"
                fill="#3b82f6"
                radius={[4, 4, 0, 0]}
                stroke="#1d4ed8"
                strokeWidth={1}
              />
            </BarChart>
          </ChartContainer>
        </div>
      </CardContent>
    </Card>
  );
};

export default TicketCard;
