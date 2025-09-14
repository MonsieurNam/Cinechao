import type { Film } from '../types';

// Constants
export const STANDARD_SEAT_PRICE: number = 12.00;
export const VIP_SEAT_PRICE: number = 20.00;
export const SERVICE_FEE_PER_TICKET: number = 0.50;
export const VIP_PRICE_DIFFERENCE: number = VIP_SEAT_PRICE - STANDARD_SEAT_PRICE;

export const mockFilms: Film[] = [
  {
    id: 1,
    title: "The Last Adventure",
    pg: "PG-13",
    duration: "2h 15m",
    rating: 8.5,
    genres: ["Action", "Adventure", "Sci-Fi"],
    poster: "https://via.placeholder.com/300x450/1e3a8a/ffffff?text=Last+Adventure",
    synopsis: "In a dystopian future, a group of rebels embark on a dangerous mission to save humanity.",
    showtimes: ["11:00 AM", "2:30 PM", "6:00 PM", "9:15 PM"]
  },
  {
    id: 2,
    title: "Midnight in Paris",
    pg: "R",
    duration: "1h 48m",
    rating: 9.0,
    genres: ["Comedy", "Romance"],
    poster: "https://via.placeholder.com/300x450/7e22ce/ffffff?text=Midnight+Paris",
    synopsis: "A nostalgic screenwriter magically finds himself transported to 1920s Paris each night.",
    showtimes: ["12:15 PM", "3:45 PM", "7:30 PM"]
  }
];

// ...existing code...