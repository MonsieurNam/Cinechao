import { apiClient } from "@/services/api";
import type { ApiResponse } from "@/services/api";
import type { Showtime } from "../types/showtime";

export const getShowtimeCalendar = async (): Promise<ApiResponse<Showtime[]>> => {
  const response = await apiClient.get<ApiResponse<Showtime[]>>("/admin/showtimes/calendar");
  return response.data;
};
