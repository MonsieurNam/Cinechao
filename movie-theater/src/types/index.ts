// src/types/index.ts

import type { ReactNode } from "react";
// Import các kiểu API từ services/selling/index.ts để đảm bảo nhất quán
import type {
  MovieDetailsFromAPI,
  FoodDrinkFromAPI,
  ShowtimeShortFromAPI,
  SeatFromAPI,
  PromotionFromAPI,
  CustomerAccountFromAPI,
  // Không cần import CreateInvoicePayload ở đây vì nó chỉ là API payload
  CreateInvoiceResponseFromAPI,
} from '@/services/selling'; // Đảm bảo đường dẫn đúng

// =================================================================================
// Core Data Types (Clean, for Frontend Internal Use - camelCase)
// These types represent the data AFTER it has been processed from API responses
// into a format convenient for frontend components (e.g., camelCase keys).
// =================================================================================

/**
 * Clean data type for a movie, used in components like FilmCard (simplified list view).
 * Maps from SellingMovieFromAPI.
 */
export interface Film {
  id: string; // movie_id (string từ API)
  title: string; // movie_name_english
  poster: string; // poster_url
  duration: number; // duration
  pg: string; // age_rating
  genres: string[]; // genres
  rating?: number; // rating
  showtimes?: Showtime[];
  synopsis?: string; 
}

/**
 * Clean data type for detailed movie information, used in movie detail pages.
 * Maps from MovieDetailsFromAPI.
 */
export interface MovieDetails extends Film {
  movieId: string; // movie_id
  movieNameVn?: string; // movie_name_vn
  director?: string; // director
  actor?: string; // actor
  content?: string; // content
  synopsis?: string; // content (alias)
  trailerUrl?: string; // trailer_url
  fromDate?: string; // from_date
  toDate?: string; // to_date
  bannerUrl?: string; // banner_url
  productCompanyName?: string; // product_company_name
  versionName?: string; // version_name
}

/**
 * Clean data type for food/drink items.
 * Maps from FoodDrinkFromAPI.
 */
export interface Concession {
  id: string; // food_drink_id (number, chuyển sang string cho React keys)
  foodDrinkId: number; // food_drink_id (number, giữ nguyên để gửi lại API)
  name: string; // food_drink_name
  price: number; // price
  quantity: number; // quantity (stock)
  imageUrl?: string; // image_url
}

/**
 * Clean data type for a seat. This is the type that Seat.tsx and SeatBookingLayout.tsx use.
 * Maps from SeatFromAPI.
 */
export interface Seat {
  id: string; // seat_id (number, chuyển sang string cho React keys & truyền tới SeatBookingLayout)
  seatId: number; // seat_id (number, giữ nguyên để gửi tới API, ví dụ holdSeats)
  code: string; // seat_code
  type: 'normal' | 'vip' | 'couple'; // seat_type_name ('normal', 'VIP' -> 'vip')
  status: 'available' | 'booked' | 'held'; // status ('hold' -> 'held')
  price: number; // price
  position?: 'normal' | 'left-edge' | 'right-edge' | 'aisle-left' | 'aisle-right'; // UI layout hint (computed in slice)
}

/**
 * Clean data type for a showtime.
 * Maps from ShowtimeShortFromAPI.
 */
export interface Showtime {
    id: number; // movie_showtime_id (number, giữ nguyên)
    movieShowtimeId: number; // movie_showtime_id (number)
    startTime: string; // start_time (string)
    cinemaRoomId: number; // cinema_room_id (number)
    cinemaRoomName?: string; // Thêm tên phòng chiếu
    time: string; // Formatted time string (computed)
    movieId: string;
}

/**
 * Clean data type for an applied promotion.
 * Maps from PromotionFromAPI.
 */
export interface CleanPromotion {
  promotionId: string; // promotion_id
  promotionCode: string; // promotion_code
  title: string;
  discountLevel: number; // discount_level
  detail: string;
  startTime: string; // start_time
  endTime: string; // end_time
  image: string;
  quantity: number;
}

/**
 * Clean data type for a customer account.
 * Maps from CustomerAccountFromAPI.
 */
export interface CleanCustomerAccount {
  accountId: string; // account_id
  fullName: string; // full_name
  phoneNumber: string; // phone_number
  email: string; // email
}


// =================================================================================
// Interfaces for UI State & User Selections (Specific to Selling Flow)
// These types reflect the current state of user choices in the Redux store
// which might be a subset of the core data types or include additional UI-specific info.
// =================================================================================

/**
 * Information about a seat currently selected by the user for booking.
 * This will be stored in selectedSeats array in sellingSlice.
 * Its seatId is number (from API), but code is string.
 */
export interface SelectedSeatInfo {
  seatId: number; // The numeric ID to send to backend (từ API)
  seatCode: string; // For display
  price: number; // Giá của ghế đã chọn
  type: 'normal' | 'vip' | 'couple'; // Loại ghế đã chọn
}

export interface SelectedConcessionInfo {
  foodDrinkId: number; // The numeric ID from the Concession
  foodDrinkName: string; // The name from the Concession
  quantity: number; // The quantity selected by the user
  pricePerItem: number; // Added for easier display of individual item price
  subtotal: number; // Computed field (item.price * quantity)
}

export interface UiSuggestion {
  type: 'suggestion' | 'error'; // <-- THÊM DÒNG NÀY
  message: string;
  recommendedSeatIds: string[];
  problematicSeatIds: string[];
}


// =================================================================================
// Interfaces for Other Features
// =================================================================================

/**
 * Clean data type for a complete booking (after it's confirmed).
 * This might be used for a "My Bookings" page or confirmation page display.
 */
export interface Booking {
  id: string; // invoice_id
  movieTitle: string;
  showtime: string;
  cinemaRoomName?: string; // Thêm tên phòng chiếu
  seats: string[]; // seat_codes
  totalAmount: number;
  status: "Confirmed" | "Pending" | "Cancelled"; // Maps from API status
  customer?: string; // customer name or phone
  bookingDate?: string; // booking_date
  purchasedConcessions?: {
    itemId: string; // food_drink_id (string)
    name: string;
    pricePerItem: number;
    quantity: number;
    itemTotal: number;
  }[];
}

/**
 * Basic user profile information.
 */
export interface UserProfile {
  id: string;
  name: string;
  email: string;
  role: 'employee' | 'admin' | 'customer';
  avatarUrl?: string;
}