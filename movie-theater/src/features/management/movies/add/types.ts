/**
 * Interface for add movie form data
 * Following SRS v1.2, section 3.1.9.2
 */
export interface AddMovieFormData {
  /** Movie name - required */
  name: string;

  /** Release start date - required */
  fromDate: string; // Format: YYYY-MM-DD

  /** Release end date - required */
  toDate: string; // Format: YYYY-MM-DD

  /** Main actor - required */
  actor: string;

  /** Production company - required */
  productionCompany: string;

  /** Director - required */
  director: string;

  /** Runtime in minutes - required, minimum 1 */
  runningTime: number;

  /** Trailer URL - required, must be valid URL */
  trailer: string;

  /** Movie description - required */
  content: string;

  /** Movie version - required */
  version: MovieVersion;

  /** Movie genres - required, multi-select */
  genres: string[];

  /** Cinema room ID - required */
  cinemaRoomId: string;

  /** Showtimes - required, at least one */
  showtimes: ShowtimeData[];

  /** Movie poster file - vertical image */
  poster?: File | null;

  /** Movie banner file - horizontal image */
  banner?: File | null;
}

/**
 * Movie version types
 */
export type MovieVersion = "2D" | "3D" | "IMAX";

/**
 * Showtime data structure
 */
export interface ShowtimeData {
  id: string;
  date: string;
  time: string;
  cinemaRoom: string; // Store cinema room with each showtime
}

/**
 * Cinema room data structure
 */
export interface CinemaRoom {
  id: string;
  name: string;
  capacity: number;
  type: string;
}

/**
 * Validation errors for form
 */
export interface FormErrors {
  [key: string]: string;
}

/**
 * Constants for form options
 */
export const MOVIE_VERSIONS: {
  value: MovieVersion;
  label: string;
  description: string;
}[] = [
  { value: "2D", label: "2D", description: "Standard 2D viewing experience" },
  { value: "3D", label: "3D", description: "3D viewing with special glasses" },
  {
    value: "IMAX",
    label: "IMAX",
    description: "Premium large screen experience",
  },
];

export const MOVIE_GENRES: string[] = [
  "Action",
  "Adventure",
  "Animation",
  "Comedy",
  "Crime",
  "Documentary",
  "Drama",
  "Fantasy",
  "Horror",
  "Mystery",
  "Romance",
  "Sci-Fi",
  "Thriller",
  "War",
  "Western",
];

/**
 * Mock cinema rooms data
 */
export const MOCK_CINEMA_ROOMS: CinemaRoom[] = [
  { id: "room-1", name: "Theater 1", capacity: 120, type: "Standard" },
  { id: "room-2", name: "Theater 2", capacity: 150, type: "Premium" },
  { id: "room-3", name: "Theater 3", capacity: 80, type: "VIP" },
  { id: "room-4", name: "IMAX Theater", capacity: 200, type: "IMAX" },
  { id: "room-5", name: "Theater 5", capacity: 100, type: "Standard" },
];

/**
 * Default form data
 */
export const DEFAULT_FORM_DATA: AddMovieFormData = {
  name: "",
  fromDate: "",
  toDate: "",
  actor: "",
  productionCompany: "",
  director: "",
  runningTime: 0,
  version: "2D" as MovieVersion,
  genres: [],
  trailer: "",
  content: "",
  cinemaRoomId: "",
  showtimes: [],
  poster: null,
  banner: null,
  title: "",
  description: "",
  genre: "",
  duration: 0,
  language: "",
  rating: "",
  cast: [],
  trailerUrl: "",
};

/**
 * Utility function to generate unique ID
 */
export const generateId = (): string => {
  return Date.now().toString(36) + Math.random().toString(36).substr(2);
};

export const validateAddMovieForm = (data: AddMovieFormData): FormErrors => {
  const errors: FormErrors = {};

  // ... existing validations ...

  // Cinema Room validation
  if (!data.cinemaRoomId.trim()) {
    errors.cinemaRoomId = "Cinema room is required";
  }

  // Showtimes validation
  if (!data.showtimes || data.showtimes.length === 0) {
    errors.showtimes = "At least one showtime is required";
  }

  return errors;
};

// Update AddMovieFormData to match schema
export interface AddMovieFormData {
  // Basic Information
  title: string;
  description: string;
  genre: string;
  duration: number;
  language: string;
  rating: string;
  director: string;
  cast: string[];

  // Release Schedule
  fromDate: string;
  toDate: string;

  // Movie Images
  poster?: File | null;
  banner?: File | null;

  // Movie Trailer
  trailerUrl: string;

  // Showtimes
  showtimes: ShowtimeData[];
}

// Validation state
export interface ValidationState {
  errors: Record<string, string[]>;
  touched: Record<string, boolean>;
  isValid: boolean;
}
