import type {
  ProductByType,
  ProductSummary,
  PromotionSummary,
  RevenueByRange,
  RevenueSummary,
  ShowtimeByRoom,
  TicketByRange,
  TicketSummary,
  TopMovie,
} from "@/services/analytics";
import { analyticsService } from "@/services/analytics";
import { useEffect, useState } from "react";

interface DashboardData {
  revenueData: RevenueSummary | null;
  revenueChartData: RevenueByRange | null;
  ticketData: TicketSummary | null;
  ticketChartData: TicketByRange | null;
  productData: ProductSummary | null;
  productByType: ProductByType[];
  topMovies: TopMovie[];
  showtimeByRoom: ShowtimeByRoom[];
  promotionData: PromotionSummary | null;
}

interface UseDashboardDataReturn extends DashboardData {
  loading: boolean;
  error: string | null;
  refetch: () => void;
}

export const useDashboardData = (): UseDashboardDataReturn => {
  const [data, setData] = useState<DashboardData>({
    revenueData: null,
    revenueChartData: null,
    ticketData: null,
    ticketChartData: null,
    productData: null,
    productByType: [],
    topMovies: [],
    showtimeByRoom: [],
    promotionData: null,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = async () => {
    try {
      setLoading(true);
      setError(null);

      // Get current week (Monday to Sunday) for charts
      const today = new Date();
      const currentDay = today.getDay(); // 0 = Sunday, 1 = Monday, ..., 6 = Saturday
      const daysFromMonday = currentDay === 0 ? 6 : currentDay - 1; // Convert to Monday = 0

      const monday = new Date(today);
      monday.setDate(today.getDate() - daysFromMonday);
      monday.setHours(0, 0, 0, 0);

      const sunday = new Date(monday);
      sunday.setDate(monday.getDate() + 6);
      sunday.setHours(23, 59, 59, 999);

      const fromDate = monday.toISOString().split("T")[0];
      const toDate = sunday.toISOString().split("T")[0];

      console.log("Current week range:", {
        fromDate,
        toDate,
        monday: monday.toDateString(),
        sunday: sunday.toDateString(),
      });

      // Fetch real API data
      const [
        revenueSummary,
        revenueChart,
        ticketSummary,
        ticketChart,
        productSummary,
        productByType,
        topMovies,
      ] = await Promise.all([
        analyticsService.getRevenueSummary(),
        analyticsService.getRevenueByRange(fromDate, toDate),
        analyticsService.getTicketsSummary(),
        analyticsService.getTicketsByRange(fromDate, toDate),
        analyticsService.getProductSummary(),
        analyticsService.getProductByType(),
        analyticsService.getTopMovies(5),
      ]);

      // Debug: Log API responses
      console.log("productSummary:", productSummary);
      console.log("productByType:", productByType);
      console.log("topMovies:", topMovies);

      // Mock data for other components (will be replaced with real APIs later)
      const mockShowtimeByRoom = [
        {
          cinema_room_id: 1,
          cinema_room_name: "Room 1",
          today: { count: 5 },
          this_week: { count: 30 },
          this_month: { count: 120 },
        },
        {
          cinema_room_id: 2,
          cinema_room_name: "Room 2",
          today: { count: 3 },
          this_week: { count: 25 },
          this_month: { count: 100 },
        },
        {
          cinema_room_id: 3,
          cinema_room_name: "Room 3",
          today: { count: 8 },
          this_week: { count: 45 },
          this_month: { count: 180 },
        },
        {
          cinema_room_id: 4,
          cinema_room_name: "Room 4",
          today: { count: 12 },
          this_week: { count: 70 },
          this_month: { count: 280 },
        },
        {
          cinema_room_id: 5,
          cinema_room_name: "Room 5",
          today: { count: 2 },
          this_week: { count: 15 },
          this_month: { count: 60 },
        },
      ];

      const mockPromotionData = {
        total: 16,
        active: 10,
        expired: 6,
      };

      // Safely extract productByType data
      const safeProductByType = productByType?.data || [];
      const safeTopMovies = topMovies?.data || [];

      setData({
        revenueData: revenueSummary,
        revenueChartData: revenueChart,
        ticketData: ticketSummary,
        ticketChartData: ticketChart,
        productData: productSummary,
        productByType: safeProductByType,
        topMovies: safeTopMovies,
        showtimeByRoom: mockShowtimeByRoom,
        promotionData: mockPromotionData,
      });

      console.log("Dashboard data loaded successfully");
    } catch (error) {
      console.error("Error loading dashboard data:", error);
      setError(
        error instanceof Error ? error.message : "Failed to load dashboard data"
      );
      // Set default values to prevent crashes
      setData({
        revenueData: null,
        revenueChartData: null,
        ticketData: null,
        ticketChartData: null,
        productData: null,
        productByType: [],
        topMovies: [],
        showtimeByRoom: [],
        promotionData: null,
      });
    } finally {
      setLoading(false);
    }
  };

  const refetch = () => {
    fetchData();
  };

  useEffect(() => {
    fetchData();
  }, []);

  return {
    ...data,
    loading,
    error,
    refetch,
  };
};
