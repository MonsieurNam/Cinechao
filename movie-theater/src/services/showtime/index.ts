/* eslint-disable @typescript-eslint/no-explicit-any */
import type { ApiResponse, PaginatedResponse } from "../api";
import { apiClient } from "../api";

// Types cho showtime
export interface Showtime {
  movieShowtimeId: string;
  id: string;
  movieId: string;
  movieTitle: string;
  roomId: string;
  roomName: string;
  startTime: string;
  endTime: string;
  price: number;
  status: "scheduled" | "ongoing" | "completed" | "cancelled";
  availableSeats: number;
  totalSeats: number;
  createdAt: string;
  updatedAt: string;
}

export interface CreateShowtimeRequest {
  movieId: string;
  roomId: string;
  startTime: string;
  price: number;
}

export interface UpdateShowtimeRequest extends Partial<CreateShowtimeRequest> {
  id: string;
}

export interface ShowtimeFilters {
  movieId?: string;
  roomId?: string;
  date?: string;
  status?: "scheduled" | "ongoing" | "completed" | "cancelled";
  page?: number;
  limit?: number;
}

export interface CinemaRoom {
  cinema_room_id: number;
  cinema_room_name: string;
}

export interface ShowtimeData {
  cinema_room_id: number;
  date: string;
  time: string;
}

export interface MovieShowtime {
  movie_showtime_id: number;
  cinema_room_id: number;
  cinema_room_name: string;
  start_time: string;
  end_time: string;
}

export interface AddShowtimeRequest {
  movieId: number | string;
  showtimes: ShowtimeData[];
}

// Showtime Service
export const showtimeService = {
  // Lấy danh sách showtime với phân trang
  getShowtimes: async (
    filters?: ShowtimeFilters
  ): Promise<PaginatedResponse<Showtime>> => {
    const params = new URLSearchParams();
    if (filters?.movieId) params.append("movieId", filters.movieId);
    if (filters?.roomId) params.append("roomId", filters.roomId);
    if (filters?.date) params.append("date", filters.date);
    if (filters?.status) params.append("status", filters.status);
    if (filters?.page) params.append("page", filters.page.toString());
    if (filters?.limit) params.append("limit", filters.limit.toString());

    const response = await apiClient.get(`/showtimes?${params.toString()}`);
    return response.data;
  },

  // Lấy chi tiết showtime theo ID
  getShowtimeById: async (id: string): Promise<ApiResponse<Showtime>> => {
    const response = await apiClient.get(`/showtimes/${id}`);
    return response.data;
  },

  // Tạo showtime mới
  createShowtime: async (
    data: CreateShowtimeRequest
  ): Promise<ApiResponse<Showtime>> => {
    const response = await apiClient.post("/showtimes", data);
    return response.data;
  },

  // Cập nhật showtime
  updateShowtime: async (
    id: string,
    data: { cinema_room_id: number; date: string; time: string }
  ): Promise<ApiResponse<MovieShowtime>> => {
    const response = await apiClient.put(`/admin/showtimes/${id}`, data);
    return response.data;
  },

  // Xóa showtime
  deleteShowtime: async (id: string): Promise<ApiResponse<void>> => {
    const response = await apiClient.delete(`/admin/showtimes/${id}`);
    return response.data;
  },

  // Lấy showtime theo phim (đúng endpoint: /showtimes/movie/{movieId}?date=...)
  getShowtimesByMovie: async (
    movieId: string,
    date?: string
  ): Promise<ApiResponse<Showtime[]>> => {
    let url = `/showtimes/movie/${movieId}`;
    if (date) url += `?date=${date}`;
    const response = await apiClient.get(url);
    return response.data;
  },

  // Lấy showtime theo ngày
  getShowtimesByDate: async (
    date: string
  ): Promise<ApiResponse<Showtime[]>> => {
    const response = await apiClient.get(`/showtimes/by-date/${date}`);
    return response.data;
  },

  // Lấy ghế đã đặt cho showtime
  getBookedSeats: async (
    showtimeId: string
  ): Promise<ApiResponse<string[]>> => {
    const response = await apiClient.get(
      `/showtimes/${showtimeId}/booked-seats`
    );
    return response.data;
  },

  // Lấy danh sách cinema rooms
  getCinemaRooms: async (): Promise<CinemaRoom[]> => {
    const response = await apiClient.get("/admin/cinema-rooms");
    return response.data.data;
  },

  // Thêm multiple showtimes
  addShowtimes: async (data: AddShowtimeRequest): Promise<any> => {
    const response = await apiClient.post("/admin/showtimes", data);
    return response.data;
  },

  // Lấy danh sách showtime theo movie (admin)
  getShowtimesByMovieAdmin: async (
    movieId: string | number
  ): Promise<MovieShowtime[]> => {
    const response = await apiClient.get(`/admin/showtimes/movie/${movieId}`);
    if (Array.isArray(response.data.data)) {
      return response.data.data;
    }
    return [];
  },
};

export default showtimeService;
