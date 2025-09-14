// src/services/selling/index.ts

import { apiClient, type ApiResponse } from "../api"; // Đảm bảo đường dẫn đúng tới file api.ts

// =================================================================================
// 1. INTERFACES: DỮ LIỆU THÔ TỪ API
// =================================================================================

// --- Dữ liệu nhận về (API Responses) ---
export interface BookingDetailsFromAPI {
  invoice: {
    INVOICE_ID: string;
    ACCOUNT_ID: string;
    BOOKING_DATE: string;
    TOTAL_AMOUNT: number;
    USE_SCORE: number;
    ADD_SCORE: number;
    PROMOTION_ID: string | null;
    PAYMENT_METHOD: string;
    MOVIE_ID: string;
    MOVIE_SHOWTIME_ID: number;
    STATUS: string;
    CREATED_AT: string;
    customer_name: string;
    customer_email: string;
    customer_phone: string;
  };
  movie: {
    MOVIE_ID: string;
    MOVIE_NAME_ENGLISH: string;
    DIRECTOR: string;
    ACTOR: string;
    CONTENT: string;
    FROM_DATE: string;
    TO_DATE: string;
    TRAILER_URL: string;
    POSTER_URL: string;
    BANNER_URL: string | null;
    RATING: number | null;
    DURATION: number;
    AGE_RATING: string;
    STATUS: number;
    VERSION_NAME: string;
    COMPANY_NAME: string;
  };
  showtime: {
    MOVIE_SHOWTIME_ID: number;
    MOVIE_ID: string;
    CINEMA_ROOM_ID: number;
    START_TIME: string;
    END_TIME: string;
    ROOM_NAME: string;
    CAPACITY: number;
    ROOM_TYPE: string;
  };
  seats: Array<{
    SEAT_ID: number;
    SEAT_CODE: string;
    SEAT_TYPE_ID: number;
    STATUS: string;
    SEAT_TYPE_NAME: string;
    PRICE: number;
  }>;
  food_drinks: any[]; // Giữ any[] vì ví dụ là mảng rỗng, hoặc định nghĩa chi tiết nếu cần
  promotion: {
    // Định nghĩa cấu trúc promotion nếu có, ở đây ví dụ là null
  } | null;
  genres: Array<{
    GENRES_ID: number;
    GENRES_NAME: string;
  }>;
  summary: {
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
export interface MovieWithShowtimesTodayFromAPI {
  movie: {
    movieId: string;
    movieNameEnglish: string;
    poster_url: string;
    duration: number;
    age_rating: string;
    rating: number;
    director: string;
    actor: string;
    content: string;
    from_date: string;
    to_date: string;
    genres: Array<{ genresId: number; genresName: string }>;
  };
  showtimes: Array<{
    cinemaRoom: { cinemaRoomId: number; cinemaRoomName: string };
    startTime: string;
    endTime: string;
  }>;
}

export interface MovieDetailsFromAPI {
  movie_id: string;
  movie_name_english: string;
  poster_url: string;
  duration: number;
  age_rating: string;
  genres?: string[];
  rating?: number;
  director: string;
  actor: string;
  content: string;
  trailer_url: string;
  from_date: string;
  to_date: string;
  banner_url: string;
  product_company_name: string;
  version_name: string;
  movie_name_vn?: string;
}

export interface ShowtimeShortFromAPI {
  movie_showtime_id: number;
  cinema_room_id: number;
  start_time: string;
}

export interface SeatFromAPI {
  seat_id: number;
  seat_code: string;
  status: 'available' | 'booked' | 'held';
  seat_type_name: 'normal' | 'vip' | 'couple';
  price: number;
}
export type SeatMapFromAPI = SeatFromAPI[];

export interface FoodDrinkFromAPI {
  foodDrinkId: number;
  foodDrinkName: string;
  quantity: number;
  price: number;
  type: string;
  status: number;
  food_drink_url?: string | null;
}

export interface PromotionFromAPI {
  promotion_id: string;
  promotion_code: string;
  title: string;
  discount_level: number;
  detail: string;
  start_time: string;
  end_time: string;
  image: string;
  quantity: number;
}

export interface CustomerAccountFromAPI {
  account_id: string;
  full_name: string;
  phone_number: string;
  email: string;
}

export interface HeldSeatFromAPI {
  seat_id: number;
  seat_code: string;
  seat_type_name: 'normal' | 'vip' | 'couple';
  price: number;
  status: 'hold';
  expire_time: string;
}
export interface ConfirmationDetails {
  invoice: any; // Bạn có thể định nghĩa kiểu chi tiết hơn cho các đối tượng này
  movie: any;
  showtime: any;
  seats: any[];
  food_drinks: any[];
  promotion: any;
  genres: any[];
  summary: any;
}
export interface CreateInvoiceResponseFromAPI {
  invoice_id: string;
  total_amount: number;
  use_score: number;
  add_score: number;
  booking_date: string;
  status: 'pending' | 'paid' | 'cancelled';
}

export interface UpdateInvoiceStatusResponse {
  invoice_id: string;
  old_status: string;
  new_status: 'paid' | 'cancelled' | 'pending';
  message: string;
  updated_at: string;
}

export interface CreateVnpayUrlResponse {
  paymentUrl: string;
}


// --- Dữ liệu gửi đi (API Payloads) ---

export interface HoldSeatsPayload {
  seat_ids: number[];
}

export interface CreateInvoicePayload {
  account_id?: string| null;
  total_amount: number;
  use_score: number;
  promotion_id?: string;
  payment_method: 'cash' | 'card' | 'momo' | 'vnpay';
  movie_id: string;
  seat_ids: string[];
  food_drink_items: Array<{
    food_drink_id: string;
    quantity: number;
  }>;
  movie_showtime_id: string;
  status: 'pending' | 'paid'; // Mở rộng để phù hợp luồng gộp
}

export interface UpdateInvoiceStatusPayload {
  status: 'paid' | 'cancelled' | 'pending';
}

export interface CreateVnpayUrlPayload {
  invoiceId: string;
  locale?: 'vn' | 'en';
}


// =================================================================================
// 2. SELLING SERVICE: TẬP HỢP CÁC HÀM GỌI API
// =================================================================================

export const sellingService = {

  // --- LẤY THÔNG TIN (GET REQUESTS) ---

  /** Lấy tất cả phim có suất chiếu hôm nay */
  getMoviesWithShowtimesToday: async (): Promise<ApiResponse<MovieWithShowtimesTodayFromAPI[]>> => {
    const response = await apiClient.get("/selling/movies-with-showtimes-today");
    return response.data;
  },

  /** Lấy chi tiết một phim */
  getSellingMovieDetails: async (movieId: string): Promise<ApiResponse<MovieDetailsFromAPI>> => {
    const response = await apiClient.get(`/selling/movies/${movieId}`);
    return response.data;
  },

  /** Lấy các suất chiếu trong ngày của một phim */
  getShowtimesForSellingMovie: async (movieId: string): Promise<ApiResponse<ShowtimeShortFromAPI[]>> => {
    const response = await apiClient.get(`/selling/movies/${movieId}/showtimes`);
    return response.data;
  },

  /** Lấy sơ đồ ghế của một suất chiếu */
  getSeatMap: async (movieShowtimeId: number): Promise<ApiResponse<SeatMapFromAPI>> => {
    const response = await apiClient.get(`/invoices/${movieShowtimeId}/seats`); // Sửa lại URL theo tài liệu mới
    return response.data;
  },
  
  /** Lấy danh sách đồ ăn & thức uống */
  getFoodAndDrinks: async (): Promise<ApiResponse<FoodDrinkFromAPI[]>> => {
    const response = await apiClient.get("/food-drinks");
    return response.data;
  },
  
  /** Lấy thông tin khuyến mãi bằng mã */
  getPromotionByCode: async (promotionCode: string): Promise<ApiResponse<PromotionFromAPI>> => {
    const response = await apiClient.get(`/selling/promotions/${promotionCode}`);
    return response.data;
  },

  /** Lấy thông tin tài khoản khách hàng bằng SĐT */
  getAccountByPhone: async (phoneNumberValue: string): Promise<ApiResponse<CustomerAccountFromAPI>> => {
    const response = await apiClient.get('/selling/accounts', {
      // SỬA LẠI TÊN THAM SỐ TẠI ĐÂY
      // Tên thuộc tính trong object này phải khớp với tên backend yêu cầu.
      params: { 
        phone_number: phoneNumberValue 
      }
    });
    return response.data;
  },

  // --- THAO TÁC (POST, PUT REQUESTS) ---

  /** Giữ ghế cho một suất chiếu */
  holdSeats: async (movieShowtimeId: number, seatIds: number[]): Promise<ApiResponse<HeldSeatFromAPI[]>> => {
    const payload: HoldSeatsPayload = { seat_ids: seatIds };
    const response = await apiClient.post(`/invoices/${movieShowtimeId}/hold-seats`, payload); // Sửa lại URL theo tài liệu mới
    return response.data;
  },

  /** Nhả một ghế đã giữ */
  releaseSingleSeat: async (seatId: number): Promise<ApiResponse<void>> => {
    const response = await apiClient.put(`/invoices/seats/${seatId}/release`); // Sửa lại URL theo tài liệu mới
    return response.data;
  },

  /** Tạo một hóa đơn mới */
  createInvoice: async (payload: CreateInvoicePayload): Promise<ApiResponse<CreateInvoiceResponseFromAPI>> => {
    const response = await apiClient.post("/invoices", payload);
    return response.data;
  },

  /** Cập nhật trạng thái một hóa đơn */
  updateInvoiceStatus: async (
    invoiceId: string,
    payload: UpdateInvoiceStatusPayload
  ): Promise<ApiResponse<UpdateInvoiceStatusResponse>> => {
    const response = await apiClient.put<ApiResponse<UpdateInvoiceStatusResponse>>(
      `/invoices/${invoiceId}/status`,
      payload
    );
    return response.data;
  },

  /** Tạo URL thanh toán VNPAY */
  createVnpayPaymentUrl: async (
    payload: CreateVnpayUrlPayload
  ): Promise<ApiResponse<CreateVnpayUrlResponse>> => {
    const response = await apiClient.post<ApiResponse<CreateVnpayUrlResponse>>(
        `/payments/vnpay/create`,
        payload
    );
    return response.data;
  },
   /**
   * Cập nhật trạng thái các ghế liên quan đến hóa đơn thành 'booked'.
   * Wrapper cho endpoint PUT /api/invoices/{invoiceId}/seats/booked.
   * @param {string} invoiceId - ID của hóa đơn.
   * @returns {Promise<ApiResponse<any>>} - API có thể trả về thông tin chi tiết, ta dùng `any` cho đơn giản.
   */
  updateSeatsToBooked: async (invoiceId: string): Promise<ApiResponse<any>> => {
    const response = await apiClient.put(`/invoices/${invoiceId}/seats/booked`);
    return response.data;
  },

  /**
   * Cập nhật trạng thái các ghế liên quan đến hóa đơn thành 'available' (để dọn dẹp khi lỗi).
   * Wrapper cho endpoint PUT /api/invoices/{invoiceId}/seats/available.
   * @param {string} invoiceId - ID của hóa đơn.
   * @returns {Promise<ApiResponse<any>>}
   */
  updateSeatsToAvailable: async (invoiceId: string): Promise<ApiResponse<any>> => {
    const response = await apiClient.put(`/invoices/${invoiceId}/seats/available`);
    return response.data;
  },

  /**
   * Kích hoạt việc cập nhật (trừ) kho đồ ăn/thức uống dựa trên hóa đơn.
   * Wrapper cho endpoint PUT /api/invoices/{invoiceId}/inventory.
   * @param {string} invoiceId - ID của hóa đơn.
   * @returns {Promise<ApiResponse<any>>}
   */
  updateInventory: async (invoiceId: string): Promise<ApiResponse<any>> => {
    const response = await apiClient.put(`/invoices/${invoiceId}/inventory`);
    return response.data;
  },

  /**
   * Kích hoạt việc ghi log điểm thưởng cho hóa đơn (tùy chọn).
   * Wrapper cho endpoint POST /api/invoices/{invoiceId}/score-log.
   * @param {string} invoiceId - ID của hóa đơn.
   * @returns {Promise<ApiResponse<any>>}
   */
  logScoreTransaction: async (invoiceId: string): Promise<ApiResponse<any>> => {
    const response = await apiClient.post(`/invoices/${invoiceId}/score-log`);
    return response.data;
  },
  /**
   * Lấy thông tin chi tiết đầy đủ của một hóa đơn.
   * Wrapper cho endpoint GET /api/invoices/{invoiceId}/details.
   * @param {string} invoiceId - ID của hóa đơn cần lấy chi tiết.
   * @returns {Promise<ApiResponse<BookingDetailsFromAPI>>}
   */
  getBookingDetails: async (invoiceId: string): Promise<ApiResponse<BookingDetailsFromAPI>> => {
    const response = await apiClient.get<ApiResponse<BookingDetailsFromAPI>>(
      `/invoices/${invoiceId}/details`
    );
    return response.data;
  },
};

export default sellingService;