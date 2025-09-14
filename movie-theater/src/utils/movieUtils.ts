/**
 * Phân loại phim theo ngày chiếu (now playing, coming soon, stopped)
 * @param movies Danh sách phim (phải có fromDate, toDate dạng string yyyy-MM-dd)
 * @param refDate Ngày tham chiếu (Date hoặc string yyyy-MM-dd), mặc định là hôm nay
 * @param comingSoonRange Số ngày tối đa để tính là coming soon (mặc định 14)
 * @returns { nowPlaying: Movie[], comingSoon: Movie[], stopped: Movie[] }
 */
export function classifyMoviesByDate<T extends { fromDate: string; toDate: string }>(
  movies: T[],
  refDate: Date | string = new Date(),
  comingSoonRange: number = 14
) {
  const today = typeof refDate === 'string' ? new Date(refDate) : refDate;
  // reset giờ về 0 để so sánh đúng
  today.setHours(0,0,0,0);
  const nowPlaying: T[] = [];
  const comingSoon: T[] = [];
  const stopped: T[] = [];
  for (const movie of movies) {
    const from = new Date(movie.fromDate);
    const to = new Date(movie.toDate);
    from.setHours(0,0,0,0);
    to.setHours(0,0,0,0);
    if (from <= today && today <= to) {
      nowPlaying.push(movie);
    } else if (from > today) {
      comingSoon.push(movie);
    } else if (to < today) {
      stopped.push(movie);
    }
  }
  return { nowPlaying, comingSoon, stopped };
}

/**
 * Tìm movie theo id từ mảng phim
 * @param movies Danh sách phim
 * @param id Id phim cần tìm
 * @returns Movie hoặc undefined nếu không tìm thấy
 */
export function getMovieById<T extends { id: string | number }>(movies: T[], id: string | number): T | undefined {
  return movies.find(movie => movie.id === id);
}

/**
 * Tìm phòng chiếu theo id từ mảng phòng chiếu
 * @param halls Danh sách phòng chiếu
 * @param id Id phòng chiếu cần tìm
 * @returns CinemaHall hoặc undefined nếu không tìm thấy
 */
export function getCinemaHall<T extends { id: string | number }>(halls: T[], id: string | number): T | undefined {
  return halls.find(hall => hall.id === id);
}

/**
 * Tìm suất chiếu theo id từ mảng suất chiếu
 * @param showtimes Danh sách suất chiếu
 * @param id Id suất chiếu cần tìm
 * @returns ShowTime hoặc undefined nếu không tìm thấy
 */
export function getShowTime<T extends { id: string | number }>(showtimes: T[], id: string | number): T | undefined {
  return showtimes.find(showtime => showtime.id === id);
}

/**
 * Lấy thời lượng phim theo id hoặc từ object phim
 * @param movies Danh sách phim hoặc 1 phim
 * @param id (tuỳ chọn) Id phim cần lấy thời lượng
 * @returns duration (số phút) hoặc undefined nếu không tìm thấy
 */
export function getMovieDuration<T extends { id: string | number; duration?: number }>(movies: T[] | T, id?: string | number): number | undefined {
  if (Array.isArray(movies)) {
    const movie = movies.find(m => m.id === id);
    return movie?.duration;
  } else {
    return movies.duration;
  }
}