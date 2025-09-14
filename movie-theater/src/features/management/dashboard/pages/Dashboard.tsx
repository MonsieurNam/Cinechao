import MiniLoadingOverlay from "@/components/ui/MiniLoadingOverlay";
import React from "react";
import {
  ErrorDisplay,
  ProductCard,
  RevenueCard,
  RevenueChart,
  TicketCard,
  TopMoviesCard,
} from "../components";
import { useDashboardData } from "../hooks/useDashboardData";

const Dashboard: React.FC = () => {
  const {
    revenueData,
    revenueChartData,
    ticketData,
    ticketChartData,
    productData,
    productByType,
    loading,
    error,
    refetch,
  } = useDashboardData();

  // Transform ticket chart data for display
  const ticketChartDataForDisplay = React.useMemo(() => {
    if (!ticketChartData?.data) return [];

    // Create array of 7 days (Monday to Sunday)
    const daysOfWeek = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

    // Create a map of existing data
    const dataMap = new Map();
    ticketChartData.data.forEach((item) => {
      const date = new Date(item.date);
      const dayName = date.toLocaleDateString("en-US", { weekday: "short" });
      dataMap.set(dayName, item.count);
    });

    // Create display data for all 7 days
    return daysOfWeek.map((day) => ({
      day,
      tickets: dataMap.get(day) || 0,
    }));
  }, [ticketChartData]);

  if (loading) {
    return <MiniLoadingOverlay show={true} />;
  }

  if (error) {
    return <ErrorDisplay error={error} onRetry={refetch} />;
  }

  return (
    <div className="space-y-6 p-6">
      {/* Header */}
      <div className="space-y-1">
        <h1 className="text-3xl font-bold text-slate-900 dark:text-white">
          Dashboard
        </h1>
      </div>

      {/* Top Row - Revenue, Tickets, Products */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <RevenueCard data={revenueData} chartData={revenueChartData} />
        <TicketCard data={ticketData} chartData={ticketChartDataForDisplay} />
        <ProductCard data={productData} productByType={productByType} />
      </div>

      {/* Middle Row - Top Movies (Full Width) */}
      <div className="grid grid-cols-1 gap-6">
        <TopMoviesCard />
      </div>

      {/* Bottom Row - Total Revenue Chart */}
      <RevenueChart />
    </div>
  );
};

export default Dashboard;
