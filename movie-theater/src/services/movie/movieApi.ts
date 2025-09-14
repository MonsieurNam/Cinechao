// src/services/movie/movieApi.ts
import { apiClient } from "../api";

// 1. Định nghĩa cấu trúc dữ liệu gốc nhận về từ database của bạn
export interface MovieFromAPI {
  movie_id: string;
  movie_name_english: string;
  director: string;
  actor: string;
  content: string;
  from_date: string; // Quan trọng để xác định phim đang chiếu
  to_date: string;   // Quan trọng để xác định phim đang chiếu
  trailer_url: string;
  poster_url: string;
  banner_url: string;
  rating: number;
  // Lưu ý: Database của bạn không có trường GENRE và YEAR riêng.
  // Chúng ta sẽ phải xử lý chúng trong hàm transform.
}

// 2. Định nghĩa cấu trúc dữ liệu mà component HomePage.tsx cần
// Các trường trong này phải khớp với các thẻ trong file JSX của bạn
export type TransformedMovie = {
  id: string;
  title: string;
  genre: string; // Sẽ được xử lý
  year: number;  // Sẽ được xử lý
  rating: number;
  poster: string;
  banner: string; // Thêm trường banner
  trailer: string;
  fromDate: string; // Giữ lại để lọc
  toDate: string;   // Giữ lại để lọc
  content: string;  // Thêm trường mô tả cho MovieDetail
};


// 3. Hàm biến đổi dữ liệu
// Chuyển đổi dữ liệu từ cấu trúc API sang cấu trúc component cần
const transformMovieData = (apiMovie: MovieFromAPI): TransformedMovie => {
  let genreStr = "";
  const genresRaw = (apiMovie as any).genres;
  if (Array.isArray(genresRaw)) {
    if (genresRaw.length > 0 && typeof genresRaw[0] === "object" && genresRaw[0] !== null && "genresName" in genresRaw[0]) {
      genreStr = genresRaw.map((g: any) => g.genresName).join(", ");
    } else {
      genreStr = genresRaw.join(", ");
    }
  } else if (typeof genresRaw === "string") {
    genreStr = genresRaw;
  } else if (typeof (apiMovie as any).genre === "string") {
    genreStr = (apiMovie as any).genre;
  } else {
    genreStr = "Chưa rõ";
  }
  return {
    id: apiMovie.movie_id,
    title: apiMovie.movie_name_english,
    poster: apiMovie.poster_url,
    banner: apiMovie.banner_url, 
    rating: apiMovie.rating,
    trailer: apiMovie.trailer_url,
    genre: genreStr,
    year: new Date(apiMovie.from_date).getFullYear(),
    // Giữ lại ngày tháng để lọc ở front-end
    fromDate: apiMovie.from_date,
    toDate: apiMovie.to_date,
    content: apiMovie.content, // Thêm trường mô tả cho MovieDetail
  };
};


// 4. Object chứa hàm gọi API
export const movieApi = {
  getAllMovies: async (): Promise<TransformedMovie[]> => {
    // Sử dụng apiClient thay vì fetch và không fix cứng URL
    const response = await apiClient.get("/movies/all");
    const json = response.data;
    // Nếu trả về object có data là mảng
    const moviesFromApi: MovieFromAPI[] = Array.isArray(json)
      ? json
      : Array.isArray(json.data)
        ? json.data
        : [];
    // Trả về mảng phim đã được biến đổi
    return moviesFromApi.map(transformMovieData);
  },
  // Lấy chi tiết 1 phim theo id (có genres)
  getMovieById: async (id: string): Promise<any> => {
    // Đảm bảo endpoint không lặp /api nếu baseURL đã có /api
    const response = await apiClient.get(`/movies/${id}`);
    return response.data;
  },
};