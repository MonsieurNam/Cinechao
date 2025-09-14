import { useApi } from "@/app/hooks/useApi";
import { getShowtimeCalendar } from "../services/showtime.service";
import type { Showtime } from "../types/showtime";

export const useShowtimeCalendar = () => {
  return useApi<Showtime[]>(getShowtimeCalendar);
};
