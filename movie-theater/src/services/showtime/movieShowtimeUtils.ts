import { movieApi } from '../movie/movieApi';
import showtimeService from './index';
import type { Showtime } from './index';
import type { TransformedMovie } from '../movie/movieApi';

/**
 * Lấy danh sách phim kèm showtimes cho từng phim theo ngày.
 * @param date ISO string (yyyy-mm-dd)
 * @returns Danh sách phim, mỗi phim có thêm trường showtimes: Showtime[]
 */
export async function getMoviesWithShowtimesByDate(date: string): Promise<Array<TransformedMovie & { showtimes: Showtime[] }>> {
  // 1. Lấy tất cả phim
  const movies = await movieApi.getAllMovies();
  // 2. Lấy showtimes cho từng phim (song song)
  const showtimesArr = await Promise.all(
    movies.map(async (movie) => {
      const res = await showtimeService.getShowtimesByMovie(movie.id, date);
      const allShowtimes = Array.isArray(res.data) ? res.data : [];
      // Lọc lại các suất chiếu đúng ngày (nếu backend trả về nhiều ngày)
      return allShowtimes.filter(s => s.startTime && s.startTime.slice(0, 10) === date);
    })
  );
  // Chỉ trả về những phim có suất chiếu trong ngày
  return movies
    .map((movie, idx) => ({ ...movie, showtimes: showtimesArr[idx] }))
    .filter(movie => movie.showtimes.length > 0);
}

/**
 * Lấy showtimes cho 1 phim theo ngày (đảm bảo mapping đúng kiểu FE)
 * @param movieId 
 * @param date ISO string (yyyy-mm-dd)
 * @returns Showtime[]
 */
export async function getShowtimesForMovieByDate(movieId: string, date: string): Promise<Showtime[]> {
  const res = await showtimeService.getShowtimesByMovie(movieId, date);
  const allShowtimes = Array.isArray(res.data) ? res.data : [];
  return allShowtimes.filter(s => s.startTime && s.startTime.slice(0, 10) === date);
}
