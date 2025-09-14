// src\services\booking\showtimeBookingService.ts
import axios from 'axios';


export interface ShowtimeInfo {
  id: string | number;
  movieTitle: string;
  startTime: string;
  roomName: string;
  cinemaName?: string;
}

/**
 * Lấy danh sách suất chiếu cho một phim theo movieId
 * @param movieId string | number
 * @returns Promise<ShowtimeInfo[]>
 */
export async function getShowtimesByMovieId(movieId: string | number): Promise<ShowtimeInfo[]> {
  const res = await axios.get(`/api/showtimes/movie/${movieId}`);
  let arr = [];
  if (Array.isArray(res.data)) {
    arr = res.data;
  } else if (Array.isArray(res.data?.data)) {
    arr = res.data.data;
  }
  if (arr.length === 0) {
    console.warn('API trả về rỗng hoặc không đúng định dạng:', res.data);
    return [];
  }
  return arr.map((item: any) => ({
    id: item.movieShowtimeId,
    movieTitle: item.movieNameEnglish || '',
    startTime: item.startTime,
    roomName: item.cinemaRoom?.cinemaRoomName || '',
    cinemaName: item.cinemaName || '',
  }));
}

/**
 * Lấy thông tin suất chiếu cụ thể theo showtimeId từ danh sách showtimes
 * @param showtimes ShowtimeInfo[]
 * @param showtimeId string
 * @returns ShowtimeInfo | undefined
 */
export function findShowtimeById(showtimes: ShowtimeInfo[], showtimeId: string): ShowtimeInfo | undefined {
  return showtimes.find(st => st.id === showtimeId);
}
