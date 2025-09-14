import type { ApiResponse, PaginatedResponse } from "../api";
import { apiClient } from "../api";

// Types cho movie
export interface Movie {
  id: string;
  title: string;
  description: string;
  duration: number;
  releaseDate: string;
  genre: string[];
  director: string;
  cast: string[];
  posterUrl: string;
  trailerUrl: string;
  rating: number;
  status: "now_showing" | "coming_soon" | "ended";
  createdAt: string;
  updatedAt: string;
}

export interface CreateMovieRequest {
  title: string;
  description: string;
  duration: number;
  releaseDate: string;
  genre: string[];
  director: string;
  cast: string[];
  posterUrl: string;
  trailerUrl: string;
  rating: number;
  status: "now_showing" | "coming_soon" | "ended";
}

export interface UpdateMovieRequest extends Partial<CreateMovieRequest> {
  id: string;
}

export interface MovieFilters {
  status?: "now_showing" | "coming_soon" | "ended";
  genre?: string;
  search?: string;
  page?: number;
  limit?: number;
}

// Movie Service
export const movieService = {
  // Lấy danh sách phim với phân trang
  getMovies: async (
    filters?: MovieFilters
  ): Promise<PaginatedResponse<Movie>> => {
    const params = new URLSearchParams();
    if (filters?.status) params.append("status", filters.status);
    if (filters?.genre) params.append("genre", filters.genre);
    if (filters?.search) params.append("search", filters.search);
    if (filters?.page) params.append("page", filters.page.toString());
    if (filters?.limit) params.append("limit", filters.limit.toString());

    const response = await apiClient.get(`/movies?${params.toString()}`);
    return response.data;
  },

  // Lấy chi tiết phim theo ID
  getMovieById: async (id: string): Promise<ApiResponse<Movie>> => {
    const response = await apiClient.get(`/movies/${id}`);
    return response.data;
  },

  // Tạo phim mới
  createMovie: async (
    data: CreateMovieRequest
  ): Promise<ApiResponse<Movie>> => {
    const response = await apiClient.post("/movies", data);
    return response.data;
  },

  // Cập nhật phim
  updateMovie: async (
    data: UpdateMovieRequest
  ): Promise<ApiResponse<Movie>> => {
    const { id, ...updateData } = data;
    const response = await apiClient.put(`/movies/${id}`, updateData);
    return response.data;
  },

  // Xóa phim
  deleteMovie: async (id: string): Promise<ApiResponse<void>> => {
    const response = await apiClient.delete(`/movies/${id}`);
    return response.data;
  },

  // Lấy phim đang chiếu
  getNowShowing: async (): Promise<ApiResponse<Movie[]>> => {
    const response = await apiClient.get("/movies/now-showing");
    return response.data;
  },

  // Lấy phim sắp chiếu
  getComingSoon: async (): Promise<ApiResponse<Movie[]>> => {
    const response = await apiClient.get("/movies/coming-soon");
    return response.data;
  },

  // Upload poster
  uploadPoster: async (file: File): Promise<ApiResponse<{ url: string }>> => {
    const formData = new FormData();
    formData.append("poster", file);

    const response = await apiClient.post("/movies/upload-poster", formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });
    return response.data;
  },
};

export default movieService;
