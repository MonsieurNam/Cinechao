"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { RevenueByRange, RevenueSummary } from "@/services/analytics";
import { DollarSign } from "lucide-react";
import React from "react";
import { Line, LineChart, ResponsiveContainer, Tooltip } from "recharts";

interface RevenueCardProps {
  data: RevenueSummary | null;
  chartData: RevenueByRange | null;
}

const RevenueCard: React.FC<RevenueCardProps> = ({ data, chartData }) => {
  // Format chart data for the last 7 days
  const formatChartData = () => {
    if (!chartData?.data) return [];

    return chartData.data.slice(-7).map((item) => ({
      date: new Date(item.date).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
      }),
      revenue: item.revenue,
    }));
  };

  const chartDataFormatted = formatChartData();

  // Debug: Log chart data
  console.log("chartDataFormatted:", chartDataFormatted);

  return (
    <Card className="bg-white dark:bg-slate-800 text-slate-900 dark:text-white border dark:border-slate-700 shadow-lg w-full max-w-sm">
      <CardHeader className="pb-0 px-4 pt-3">
        <CardTitle className="text-slate-900 dark:text-white flex items-center justify-between">
          <span className="text-2xl font-bold tracking-wide">
            Total Revenue
          </span>
          <DollarSign className="h-5 w-5 text-green-500 dark:text-green-400" />
        </CardTitle>
      </CardHeader>
      <CardContent className="px-4 pb-2">
        <div className="text-3xl font-bold text-slate-900 dark:text-white mb-1 tracking-tight">
          ${data?.this_month.revenue?.toLocaleString() || "0"}
        </div>

        {/* Mini line chart */}
        <div className="mt-1 h-32">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart
              data={chartDataFormatted}
              margin={{
                left: 30,
                right: 30,
                top: 25,
                bottom: 25,
              }}
            >
              <Line
                type="monotone"
                dataKey="revenue"
                stroke="#3b82f6"
                strokeWidth={5}
                dot={{
                  fill: "#3b82f6",
                  strokeWidth: 1,
                  r: 5,
                }}
                activeDot={{
                  r: 6,
                  stroke: "#3b82f6",
                  strokeWidth: 1,
                }}
                connectNulls={false}
              />
              <Tooltip
                content={({ active, payload }) => {
                  if (active && payload && payload.length) {
                    const data = payload[0]?.payload;
                    return (
                      <div className="bg-white dark:bg-slate-800 p-3 border border-slate-200 dark:border-slate-700 rounded-lg shadow-lg">
                        <p className="font-semibold text-slate-900 dark:text-white">
                          {data?.date}
                        </p>
                        <p className="text-blue-600 dark:text-blue-400 text-sm">
                          Revenue: ${payload[0]?.value?.toLocaleString()}
                        </p>
                      </div>
                    );
                  }
                  return null;
                }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
};

export default RevenueCard;
