/* eslint-disable @typescript-eslint/no-explicit-any */
// Unified Movie interface - tương thích với codebase hiện tại
export interface Movie {
  // Core fields (tương thích với existing code)
  id: string | number; // Support both string and number
  title: string;
  poster: string;

  // Extended fields từ existing interfaces
  originalTitle?: string;
  pg?: string; // Age rating (existing)
  duration: string | number; // Support "2h 15m" hoặc 120 (minutes)
  rating?: number; // 1-10 scale
  genres: string[]; // Array of genres
  synopsis?: string; // Movie content
  showtimes?: string[]; // Existing format compatibility

  // SRS required fields (14 fields)
  content: string; // Detailed synopsis
  director: string;
  cast: string[]; // Array of actor names
  productionCompany: string;
  version: string[]; // 2D, 3D, IMAX, etc.
  trailerUrl: string;
  fromDate: string; // ISO date
  toDate: string; // ISO date

  // Schedule & Cinema
  showtimeDetails: MovieShowtime[]; // Detailed showtimes
  cinemaRooms: string[]; // Cinema room IDs

  // System fields
  status:
    | "draft"
    | "published"
    | "scheduled"
    | "ended"
    | "now-showing"
    | "coming-soon";
  language?: string;
  country?: string;
  ageRating?: "G" | "PG" | "PG-13" | "R" | "NC-17";
  price?: number;
  releaseDate?: string;
  createdAt?: string;
  updatedAt?: string;
  createdBy?: string;
}

// Detailed showtime structure
export interface MovieShowtime {
  id: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:mm
  cinemaRoom: string;
  price?: number;
  availableSeats?: number;
}

// Form data cho Add/Edit (tương thích với existing AddMovieFormData)
export interface MovieFormData {
  title: string;
  content: string;
  duration: number; // Always number in form
  poster: File | string | null;
  director: string;
  cast: string[];
  productionCompany: string;
  genres: string[];
  version: string[];
  trailerUrl: string;
  fromDate: string;
  toDate: string;
  showtimes: MovieShowtime[];
  cinemaRooms: string[];
}

// Migration helper - convert old Movie to new Movie
export const migrateMovieData = (oldMovie: any): Movie => {
  return {
    id: oldMovie.id,
    title: oldMovie.title,
    poster: oldMovie.poster,
    originalTitle: oldMovie.originalTitle || oldMovie.title,
    pg: oldMovie.pg || oldMovie.ageRating,
    duration: oldMovie.duration,
    rating: oldMovie.rating,
    genres: oldMovie.genres || oldMovie.genre || [],
    synopsis: oldMovie.synopsis,
    showtimes: oldMovie.showtimes || [],

    // Default values for required SRS fields
    content: oldMovie.synopsis || oldMovie.content || "",
    director: oldMovie.director || "Unknown",
    cast: oldMovie.cast || [],
    productionCompany: oldMovie.productionCompany || "Unknown",
    version: ["2D"], // Default
    trailerUrl: oldMovie.trailer || oldMovie.trailerUrl || "",
    fromDate: oldMovie.releaseDate || new Date().toISOString().split("T")[0],
    toDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)
      .toISOString()
      .split("T")[0], // +30 days

    showtimeDetails: [],
    cinemaRooms: [],
    status: oldMovie.status || "draft",
    language: oldMovie.language,
    country: oldMovie.country,
    ageRating: oldMovie.ageRating,
    price: oldMovie.price,
    releaseDate: oldMovie.releaseDate,
    createdAt: oldMovie.createdAt,
    updatedAt: oldMovie.updatedAt,
  };
};

// API Response interfaces
export interface MovieListResponse {
  movies: Movie[];
  total: number;
  page: number;
  limit: number;
}

export interface MovieDetailResponse {
  movie: Movie;
}

// Create/Update request interfaces
export interface CreateMovieRequest extends Omit<MovieFormData, "poster"> {
  poster?: string; // URL after upload
}

export interface UpdateMovieRequest extends Partial<CreateMovieRequest> {
  id: string;
}

// Movie filter/search interfaces
export interface MovieFilters {
  search?: string;
  genres?: string[];
  status?: Movie["status"];
  fromDate?: string;
  toDate?: string;
  cinemaRoom?: string;
}

// Movie statistics interface
export interface MovieStats {
  totalMovies: number;
  activeMovies: number;
  scheduledMovies: number;
  totalShowtimes: number;
  totalRevenue?: number;
}

// Validation interfaces
export interface MovieValidationErrors {
  title?: string;
  content?: string;
  duration?: string;
  poster?: string;
  director?: string;
  cast?: string;
  productionCompany?: string;
  genres?: string;
  version?: string;
  trailerUrl?: string;
  fromDate?: string;
  toDate?: string;
  showtimes?: string;
  cinemaRooms?: string;
}

// Movie display/formatting helpers
export interface MovieDisplayData {
  id: string;
  title: string;
  duration: string; // "120 minutes"
  genres: string; // "Action, Comedy"
  director: string;
  cast: string; // "Actor 1, Actor 2"
  schedule: string; // "Jan 1 - Jan 31, 2024"
  showtimesCount: number;
  status: Movie["status"];
  poster: string;
}

// Export utility types
export type MovieStatus = Movie["status"];
export type MovieVersion =
  | "2D"
  | "3D"
  | "IMAX"
  | "4DX"
  | "ScreenX"
  | "Dolby Atmos";
export type MovieGenre =
  | "action"
  | "comedy"
  | "drama"
  | "horror"
  | "romance"
  | "sci-fi"
  | "thriller"
  | "animation"
  | "documentary"
  | "fantasy"
  | "adventure"
  | "crime"
  | "family"
  | "mystery"
  | "war";

// Constants for validation
export const MOVIE_CONSTANTS = {
  MIN_DURATION: 30, // minutes
  MAX_DURATION: 300, // minutes
  MAX_TITLE_LENGTH: 200,
  MAX_CONTENT_LENGTH: 2000,
  MAX_DIRECTOR_LENGTH: 100,
  MAX_CAST_MEMBERS: 20,
  MAX_PRODUCTION_COMPANY_LENGTH: 100,
  MAX_SHOWTIMES: 50,
  SUPPORTED_IMAGE_TYPES: ["image/jpeg", "image/jpg", "image/png"],
  MAX_IMAGE_SIZE: 2 * 1024 * 1024, // 2MB
} as const;
