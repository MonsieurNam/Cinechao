/* eslint-disable @typescript-eslint/no-explicit-any */
export interface Movie {
  [x: string]: any;
  id: string;
  title: string;
  poster: string;
  originalTitle?: string;
  pg?: string;
  duration: string | number;
  rating?: number;
  genres: string[];
  synopsis?: string;
  showtimes?: string[];
  content: string;
  director: string;
  cast: string[];
  productionCompany: string;
  version: string[];
  trailerUrl: string;
  fromDate: string;
  toDate: string;
  showtimeDetails: MovieShowtime[];
  cinemaRooms: string[];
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

export interface MovieShowtime {
  id: string;
  date: string;
  time: string;
  cinemaRoom: string;
  price?: number;
}

export interface MovieFormData {
  title: string;
  originalTitle: string;
  genre: string[];
  duration: number;
  rating: number;
  releaseDate: string;
  director: string;
  cast: string[];
  synopsis: string;
  poster: string;
  trailer: string;
  status: Movie["status"];
  language: string;
  country: string;
  ageRating: Movie["ageRating"];
  price: number;
}

export interface PaginationData {
  currentPage: number;
  totalPages: number;
  totalItems: number;
  itemsPerPage: number;
}

export interface MovieListResponse {
  data: Movie[];
  pagination: {
    currentPage: number;
    totalPages: number;
    totalItems: number;
    itemsPerPage: number;
  };
}

export interface MovieResponse {
  data: Movie;
  success: boolean;
  message?: string;
}

export interface MovieFilters {
  status?: string;
  genre?: string;
  search?: string;
  dateFrom?: string;
  dateTo?: string;
}
