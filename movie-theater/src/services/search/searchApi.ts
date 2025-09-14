// src/services/search/searchApi.ts

import { apiClient } from "../api"; // Giả định bạn có file này để cấu hình axios instance

// Định nghĩa interface cho dữ liệu thô trả về từ API /api/search
// Các trường này phải khớp với các trường trong _source của Elasticsearch
export interface MovieFromES {
  id: string; // Elasticsearch trả về _id
  score: number; // Điểm số liên quan
  movie_name_english: string;
  director?: string; // Đánh dấu là optional để tránh lỗi nếu dữ liệu null
  actor?: string;
  content?: string;
  poster_url?: string;
  duration?: number;
  // Thêm các trường khác nếu bạn đã index chúng
}

// Định nghĩa interface cho toàn bộ response từ API
export interface SearchAPIResponse {
  success: boolean;
  message: string;
  data: MovieFromES[];
}

// Định nghĩa interface cho movie sau khi đã được transform để Component sử dụng
// Interface này khớp với `SearchTransformedMovie` bạn đã định nghĩa
export interface TransformedSearchResult {
  id: string;
  title: string;
  poster: string;
  director: string;
  actor: string;
  content: string;
  duration: number;
  // Thêm các trường khác mà component cần, ví dụ:
  // trailer, rating,... chúng ta sẽ gán giá trị mặc định nếu API không trả về
  trailer: string; 
  rating: number; 
}

/**
 * Hàm transform dữ liệu từ dạng API (Elasticsearch) sang dạng chuẩn cho UI.
 * @param apiMovie - Đối tượng phim thô từ API.
 * @returns - Đối tượng phim đã được chuẩn hóa.
 */
const transformApiMovie = (apiMovie: MovieFromES): TransformedSearchResult => {
  return {
    id: apiMovie.id,
    title: apiMovie.movie_name_english || "Unknown Title",
    poster: apiMovie.poster_url || "https://via.placeholder.com/200x300?text=No+Image", // URL ảnh mặc định
    director: apiMovie.director || "N/A",
    actor: apiMovie.actor || "N/A",
    content: apiMovie.content || "",
    duration: apiMovie.duration || 0,
    // Gán giá trị mặc định cho các trường có thể thiếu
    trailer: "", // API search hiện tại không trả về trailer, sẽ cập nhật sau nếu cần
    rating: 0,   // API search hiện tại không trả về rating
  };
};

// Export các hàm API
export const searchApi = {
  /**
   * Tìm kiếm phim theo từ khóa.
   * @param query - Từ khóa tìm kiếm.
   * @returns - Một Promise trả về mảng các phim đã được transform.
   */
  searchMovies: async (query: string): Promise<TransformedSearchResult[]> => {
    try {
      // **QUAN TRỌNG:** Đảm bảo endpoint này đúng.
      // Giả sử apiClient của bạn đã có baseURL là 'http://localhost:8080/api'
      // thì endpoint ở đây sẽ là '/search'
      const response = await apiClient.get<SearchAPIResponse>('/search', {
        params: { q: query }
      });
      
      // Kiểm tra response thành công và có dữ liệu là một mảng
      if (response.data && response.data.success && Array.isArray(response.data.data)) {
        // Dùng hàm transform để xử lý từng phim
        return response.data.data.map(transformApiMovie);
  }
  
      // Nếu không có dữ liệu hoặc success=false, trả về mảng rỗng
      console.warn("API không trả về dữ liệu hoặc báo lỗi:", response.data?.message);
      return [];
    } catch (error) {
      console.error("Lỗi gọi API tìm kiếm:", error);
      // Ném lỗi ra để component có thể bắt và xử lý (ví dụ: hiển thị thông báo lỗi cho người dùng)
      throw new Error("Không thể thực hiện tìm kiếm. Vui lòng thử lại sau.");
    }
  },
};

export default searchApi;