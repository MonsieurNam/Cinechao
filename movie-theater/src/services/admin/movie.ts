import type { ApiResponse } from "../api";
import { apiClient } from "../api";

// Types cho admin movie
export interface AdminMovie {
  movie_id: string;
  movie_name_english: string;
  poster_url: string | null;
  duration: number;
  age_rating: string;
  from_date: string | null;
  to_date: string | null;
  status: "draft" | "coming soon" | "scheduled" | "ended";
  hasShowtime: boolean; // Thêm field này để biết movie có showtime chưa
}

// Extended type cho movie với status database
export interface AdminMovieWithStatus extends AdminMovie {
  isActive: boolean; // true = status = 1, false = status = 0
}

export interface CreateMovieRequest {
  movie_name_english: string;
  director: string;
  actor: string;
  content: string;
  from_date: string;
  to_date: string;
  trailer_url?: string | null;
  poster_url?: string | null;
  banner_url?: string | null;
  duration: number;
  age_rating: string;
  version_id: number;
  company_id: number;
  genres: number[];
}

export interface UpdateMovieRequest extends Partial<CreateMovieRequest> {
  movie_id: string;
}

export interface MovieShowtime {
  movie_showtime_id: string;
  cinema_room_id: string;
  cinema_room_name: string;
  start_time: string;
  end_time: string;
}

export interface AddShowtimeRequest {
  movieId: string;
  showtimes: Array<{
    date: string;
    time: string;
    cinema_room_id: string;
  }>;
}

export interface Genre {
  genresId: number;
  genresName: string;
}

export interface AdminMovieDetails {
  movie_id: string;
  movie_name_english: string;
  poster_url: string | null;
  banner_url?: string | null;
  trailer_url?: string | null;
  director?: string;
  actor?: string;
  content?: string;
  rating?: number;
  duration: number;
  age_rating: string;
  from_date: string | null;
  to_date: string | null;
  genres?: string[];
  product_company_name?: string;
  version_name?: string;
  status?: string;
}

// Admin Movie Service
export const adminMovieService = {
  // Lấy danh sách tất cả phim (Admin) - chỉ active
  getAllMovies: async (): Promise<ApiResponse<AdminMovie[]>> => {
    const response = await apiClient.get("/admin/movies");
    return response.data;
  },

  // Lấy danh sách tất cả phim với status (Admin) - cả active và inactive
  getAllMoviesWithStatus: async (): Promise<
    ApiResponse<AdminMovieWithStatus[]>
  > => {
    const response = await apiClient.get("/admin/movies/with-status");
    return response.data;
  },

  // Lấy chi tiết phim theo ID (Admin)
  getMovieDetails: async (
    movieId: string
  ): Promise<ApiResponse<AdminMovieDetails>> => {
    const response = await apiClient.get(`/admin/movies/${movieId}`);
    return response.data;
  },

  // Tạo phim mới (Admin)
  createMovie: async (
    data: CreateMovieRequest
  ): Promise<ApiResponse<AdminMovie>> => {
    const response = await apiClient.post("/admin/movies", data);
    return response.data;
  },

  // Cập nhật phim (Admin)
  updateMovie: async (
    movieId: string,
    data: Partial<CreateMovieRequest>
  ): Promise<ApiResponse<AdminMovie>> => {
    const response = await apiClient.put(`/admin/movies/${movieId}`, data);
    return response.data;
  },

  // Xóa phim (Admin) - soft delete
  deleteMovie: async (movieId: string): Promise<ApiResponse<void>> => {
    const response = await apiClient.delete(`/admin/movies/${movieId}`);
    return response.data;
  },

  // Khôi phục phim (Admin)
  restoreMovie: async (movieId: string): Promise<ApiResponse<void>> => {
    const response = await apiClient.put(`/admin/movies/${movieId}/restore`);
    return response.data;
  },

  // Lấy showtimes của một phim (Admin)
  getShowtimesByMovie: async (
    movieId: string
  ): Promise<ApiResponse<MovieShowtime[]>> => {
    const response = await apiClient.get(`/admin/showtimes/movie/${movieId}`);
    return response.data;
  },

  // Thêm showtimes cho một phim (Admin)
  addMovieShowtimes: async (
    data: AddShowtimeRequest
  ): Promise<
    ApiResponse<
      Array<{ success: boolean; data?: MovieShowtime; error?: string }>
    >
  > => {
    const response = await apiClient.post("/admin/showtimes", data);
    return response.data;
  },

  // Cập nhật showtime (Admin)
  updateShowtime: async (
    showtimeId: string,
    data: {
      date?: string;
      time?: string;
      cinema_room_id?: string;
    }
  ): Promise<ApiResponse<MovieShowtime>> => {
    const response = await apiClient.put(
      `/admin/showtimes/${showtimeId}`,
      data
    );
    return response.data;
  },

  // Xóa showtime (Admin)
  deleteShowtime: async (showtimeId: string): Promise<ApiResponse<void>> => {
    const response = await apiClient.delete(`/admin/showtimes/${showtimeId}`);
    return response.data;
  },

  getAllGenres: async (): Promise<ApiResponse<Genre[]>> => {
    const response = await apiClient.get("/admin/genres");
    return response.data;
  },

  addGenre: async (data: { genresName: string }) => {
    const response = await apiClient.post("/admin/genres", data);
    return response.data;
  },

  // Lấy genresId từ genresName
  getGenreByName: async (name: string) => {
    const response = await apiClient.get(
      `/admin/genres/by-name?name=${encodeURIComponent(name)}`
    );
    return response.data;
  },

  // Lấy company_id từ company_name
  getProductionCompanyByName: async (name: string) => {
    const response = await apiClient.get(
      `/admin/production-companies/by-name?name=${encodeURIComponent(name)}`
    );
    return response.data;
  },
};

export default adminMovieService;
