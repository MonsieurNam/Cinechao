// src/data/mockData.ts

// Định nghĩa các hằng số để code dễ đọc hơn
export const MOVIE_STATUS = {
  NOW_SHOWING: "now-showing",
  COMING_SOON: "coming-soon",
  SCHEDULED: "scheduled",
  ENDED: "ended",
};

export const AGE_RATINGS = {
  P: "P",
  PG: "PG",
  PG_13: "PG-13",
  R: "R",
};

// Kiểu dữ liệu cho một bộ phim (simplified version)
export interface Movie {
  id: string;
  title: string;
  poster: string;
  duration: number; // in minutes
  director: string;
  ageRating: string;
  status: string;
  releaseDate: string;
}

// Dữ liệu phim mock từ file bạn cung cấp
export const mockMovies: Movie[] = [
  {
    id: "1",
    title: "Interstellar",
    poster: "https://image.tmdb.org/t/p/original/gEU2QniE6E77NI6lCU6MxlNBvIx.jpg",
    duration: 169,
    director: "Christopher Nolan",
    ageRating: AGE_RATINGS.PG_13,
    status: MOVIE_STATUS.NOW_SHOWING,
    releaseDate: "2024-01-15",
  },
  {
    id: "2",
    title: "La La Land",
    poster: "https://image.tmdb.org/t/p/original/uDO8zWDhfWwoFdKS4fzkUJt0Rf0.jpg",
    duration: 128,
    director: "Damien Chazelle",
    ageRating: AGE_RATINGS.PG_13,
    status: MOVIE_STATUS.NOW_SHOWING,
    releaseDate: "2024-02-01",
  },
  {
    id: "3",
    title: "The Dark Knight",
    poster: "https://image.tmdb.org/t/p/original/qJ2tW6WMUDux911r6m7haRef0WH.jpg",
    duration: 152,
    director: "Christopher Nolan",
    ageRating: AGE_RATINGS.PG_13,
    status: MOVIE_STATUS.COMING_SOON,
    releaseDate: "2024-03-01",
  },
  {
    id: "4",
    title: "Inception",
    poster: "https://image.tmdb.org/t/p/original/9gk7adHYeDvHkCSEqAvQNLV5Uge.jpg",
    duration: 148,
    director: "Christopher Nolan",
    ageRating: AGE_RATINGS.PG_13,
    status: MOVIE_STATUS.SCHEDULED,
    releaseDate: "2024-04-01",
  },
  {
    id: "6",
    title: "Avatar: The Way of Water",
    poster: "https://image.tmdb.org/t/p/original/t6HIqrRAclMCA60NsSmeqe9RmNV.jpg",
    duration: 192,
    director: "James Cameron",
    ageRating: AGE_RATINGS.PG_13,
    status: MOVIE_STATUS.NOW_SHOWING,
    releaseDate: "2024-01-15",
  },
];
