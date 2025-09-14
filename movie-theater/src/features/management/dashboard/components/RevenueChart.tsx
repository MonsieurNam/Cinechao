/* eslint-disable react-hooks/exhaustive-deps */
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { RevenueByRange } from "@/services/analytics";
import { analyticsService } from "@/services/analytics";
import React, { useEffect, useState } from "react";
import {
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

const RevenueChart: React.FC = () => {
  const [activeTab, setActiveTab] = useState("7days");
  const [chartData, setChartData] = useState<RevenueByRange | null>(null);
  const [loading, setLoading] = useState(false);

  const getDateRange = (period: string) => {
    const today = new Date();
    const toDate = today.toISOString().split("T")[0];

    const fromDate = new Date();

    switch (period) {
      case "7days":
        fromDate.setDate(today.getDate() - 6); // 7 days including today
        break;
      case "1month":
        fromDate.setMonth(today.getMonth() - 1);
        break;
      case "3months":
        fromDate.setMonth(today.getMonth() - 3);
        break;
      default:
        fromDate.setDate(today.getDate() - 6);
    }

    return {
      from: fromDate.toISOString().split("T")[0],
      to: toDate,
    };
  };

  const fetchChartData = async (period: string) => {
    try {
      setLoading(true);
      const { from, to } = getDateRange(period);
      const response = await analyticsService.getRevenueByRange(from, to);
      setChartData(response);
    } catch (error) {
      console.error("Error fetching revenue chart data:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchChartData(activeTab);
  }, [activeTab]);

  const formatChartData = () => {
    if (!chartData?.data) return [];

    return chartData.data.map((item) => ({
      date: new Date(item.date).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
      }),
      revenue: item.revenue,
    }));
  };

  const getTotalRevenue = () => {
    if (!chartData?.data) return 0;
    return chartData.data.reduce((sum, item) => sum + item.revenue, 0);
  };

  const getCurrency = () => {
    return chartData?.data?.[0]?.currency || "USD";
  };

  const displayData = formatChartData();

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle>Total Revenue</CardTitle>
            <p className="text-sm text-slate-500">Revenue overview</p>
          </div>
          <Tabs
            defaultValue="7days"
            className="w-auto"
            onValueChange={setActiveTab}
          >
            <TabsList>
              <TabsTrigger value="7days">Last 7 days</TabsTrigger>
              <TabsTrigger value="1month">Last month</TabsTrigger>
              <TabsTrigger value="3months">Last 3 months</TabsTrigger>
            </TabsList>
          </Tabs>
        </div>
      </CardHeader>
      <CardContent>
        <div className="mb-4">
          <div className="text-3xl font-bold text-slate-900 dark:text-white">
            {getCurrency()} {getTotalRevenue().toLocaleString()}
          </div>
        </div>
        <div className="h-80">
          {loading ? (
            <div className="flex items-center justify-center h-full">
              <div className="text-slate-500">Loading chart data...</div>
            </div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={displayData}>
                <XAxis
                  dataKey="date"
                  stroke="#8884d8"
                  tick={{ fill: "#8884d8" }}
                />
                <YAxis stroke="#8884d8" tick={{ fill: "#8884d8" }} />
                <Tooltip
                  content={({ active, payload, label }) => {
                    if (active && payload && payload.length) {
                      return (
                        <div className="bg-white p-3 border rounded-lg shadow-lg">
                          <p className="font-semibold">{label}</p>
                          <p className="text-blue-500">
                            Revenue: {getCurrency()}{" "}
                            {payload[0]?.value?.toLocaleString()}
                          </p>
                        </div>
                      );
                    }
                    return null;
                  }}
                />
                <Line
                  type="monotone"
                  dataKey="revenue"
                  stroke="#3B82F6"
                  strokeWidth={2}
                  fill="#3B82F6"
                  fillOpacity={0.3}
                  dot={{ fill: "#3B82F6", strokeWidth: 2, r: 4 }}
                  activeDot={{ r: 6, stroke: "#3B82F6", strokeWidth: 2 }}
                />
              </LineChart>
            </ResponsiveContainer>
          )}
        </div>
      </CardContent>
    </Card>
  );
};

export default RevenueChart;
