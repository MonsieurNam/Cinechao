import { apiClient } from "../api";

// Types for analytics data
export interface RevenueSummary {
  today: { revenue: number; currency: string };
  this_week: { revenue: number; currency: string };
  this_month: { revenue: number; currency: string };
}

export interface TicketSummary {
  today: { count: number };
  this_week: { count: number };
  this_month: { count: number };
}

export interface ProductSummary {
  total_sold: number;
  total_revenue: number;
  currency: string;
}

export interface ProductByType {
  type: string;
  total_sold: number;
  total_revenue: number;
  currency: string;
}

export interface TopMovie {
  movie_id: string;
  movie_name_english: string;
  revenue: number;
}

export interface ShowtimeByRoom {
  cinema_room_id: number;
  cinema_room_name: string;
  today: { count: number };
  this_week: { count: number };
  this_month: { count: number };
}

export interface PromotionSummary {
  total: number;
  active: number;
  expired: number;
}

export interface RevenueByRange {
  data: Array<{
    date: string;
    revenue: number;
    currency: string;
  }>;
}

export interface TicketByRange {
  data: Array<{
    date: string;
    count: number;
  }>;
}

export interface ShowtimeByRange {
  data: Array<{
    date: string;
    count: number;
  }>;
}

// Analytics Service
export const analyticsService = {
  // Revenue Analytics
  getRevenueSummary: async (): Promise<RevenueSummary> => {
    const response = await apiClient.get("/analytics/revenue/summary");
    return response.data;
  },

  getRevenueByRange: async (
    from?: string,
    to?: string
  ): Promise<RevenueByRange> => {
    const params = new URLSearchParams();
    if (from) params.append("from", from);
    if (to) params.append("to", to);

    const response = await apiClient.get(
      `/analytics/revenue?${params.toString()}`
    );
    return response.data;
  },

  // Ticket Analytics
  getTicketsSummary: async (): Promise<TicketSummary> => {
    const response = await apiClient.get("/analytics/tickets/summary");
    return response.data;
  },

  getTicketsByRange: async (
    from?: string,
    to?: string
  ): Promise<TicketByRange> => {
    const params = new URLSearchParams();
    if (from) params.append("from", from);
    if (to) params.append("to", to);

    const response = await apiClient.get(
      `/analytics/tickets?${params.toString()}`
    );
    return response.data;
  },

  // Showtime Analytics
  getShowtimesSummary: async (): Promise<TicketSummary> => {
    const response = await apiClient.get("/analytics/showtimes/summary");
    return response.data;
  },

  getShowtimesByRange: async (
    from?: string,
    to?: string
  ): Promise<ShowtimeByRange> => {
    const params = new URLSearchParams();
    if (from) params.append("from", from);
    if (to) params.append("to", to);

    const response = await apiClient.get(
      `/analytics/showtimes?${params.toString()}`
    );
    return response.data;
  },

  getShowtimesByRoom: async (): Promise<{ data: ShowtimeByRoom[] }> => {
    const response = await apiClient.get("/analytics/showtimes/by-room");
    return response.data;
  },

  // Product Analytics
  getProductSummary: async (): Promise<ProductSummary> => {
    const response = await apiClient.get("/analytics/products/summary");
    return response.data;
  },

  getProductByType: async (): Promise<{ data: ProductByType[] }> => {
    const response = await apiClient.get("/analytics/products/by-item");
    return response.data;
  },

  // Top Movies Analytics
  getTopMovies: async (limit: number = 5): Promise<{ data: TopMovie[] }> => {
    const response = await apiClient.get(
      `/analytics/movies/top?limit=${limit}`
    );
    return response.data;
  },

  // Promotion Analytics
  getPromotionsSummary: async (): Promise<PromotionSummary> => {
    const response = await apiClient.get("/analytics/promotions/summary");
    return response.data;
  },
};
