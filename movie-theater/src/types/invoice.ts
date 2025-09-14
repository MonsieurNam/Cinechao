// Common types for invoice-related data
export interface InvoiceListItem {
  customer_name: string;
  movie_poster: string;
  movie_name: string;
  BOOKING_DATE: string | number | Date;
  INVOICE_ID: string;
  MOVIE_ID: number;
  MOVIE_NAME_ENGLISH: string;
  MOVIE_NAME_VIETNAMESE: string;
  MOVIE_SHOWTIME_ID: number;
  START_TIME: string;
  END_TIME: string;
  CINEMA_ROOM_ID: number;
  CINEMA_ROOM_NAME: string;
  TOTAL_AMOUNT: number;
  STATUS: string;
  CREATED_AT: string;
  UPDATED_AT: string;
  MEMBER_ID: number;
  MEMBER_NAME: string;
  MEMBER_EMAIL: string;
  MEMBER_PHONE: string;
  SEATS: Array<{
    SEAT_ID: number;
    SEAT_NAME: string;
    SEAT_ROW: string;
    SEAT_COLUMN: number;
  }>;
  FOOD_DRINKS: Array<{
    FOOD_DRINK_ID: number;
    FOOD_DRINK_NAME: string;
    QUANTITY: number;
    PRICE: number;
    TOTAL_PRICE: number;
  }>;
  PROMOTION?: {
    PROMOTION_ID: string;
    PROMOTION_NAME: string;
    DISCOUNT_PERCENT: number;
    DISCOUNT_AMOUNT: number;
  };
  SUMMARY: {
    total_seat_price: number;
    total_food_drink_price: number;
    subtotal: number;
    discount_amount: number;
    score_used: number;
    score_earned: number;
    final_amount: number;
    total_seats: number;
    total_food_drink_items: number;
  };
}
