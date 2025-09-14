//src\services\booking\index.ts
/* eslint-disable @typescript-eslint/no-explicit-any */
import type { InvoiceListItem } from "@/types/invoice";
import type { ApiResponse, PaginatedResponse } from "../api";
import { apiClient } from "../api";

export interface UpdateInvoiceStatusPayload {
  status: "paid" | "pending" | "failed" | "cancelled";
}

/**
 * Định nghĩa các tham số tùy chọn có thể gửi lên API để lọc và phân trang.
 * Sẽ được mở rộng ở các giai đoạn sau với search, sort,...
 */
export interface InvoiceFilters {
  page?: number;
  limit?: number;
  // THÊM CÁC THUỘC TÍNH MỚI VÀO ĐÂY
  search?: string;
  status?: string;
  sortBy?: string;
  sortOrder?: "asc" | "desc";
}
// Types cho booking
export interface Booking {
  id: string;
  userId: string;
  showtimeId: string;
  seats: string[];
  totalAmount: number;
  status: "pending" | "confirmed" | "cancelled" | "completed";
  paymentMethod: string;
  paymentStatus: "pending" | "paid" | "failed";
  createdAt: string;
  updatedAt: string;
  showtime: {
    id: string;
    movieId: string;
    movieTitle: string;
    startTime: string;
    endTime: string;
    roomId: string;
    roomName: string;
  };
  user: {
    id: string;
    fullName: string;
    email: string;
  };
}

export interface CreateBookingRequest {
  showtimeId: string;
  seats: string[];
  paymentMethod: string;
  foodDrinks?: Array<{
    id: string;
    quantity: number;
  }>;
}

export interface BookingFilters {
  status?: "pending" | "confirmed" | "cancelled" | "completed";
  paymentStatus?: "pending" | "paid" | "failed";
  startDate?: string;
  endDate?: string;
  page?: number;
  limit?: number;
}

// Request/response types
export interface CreateInvoiceRequest {
  account_id: string;
  total_amount: number;
  use_score: number;
  promotion_id?: string | null;
  payment_method: string;
  movie_id: string;
  seat_ids: string[];
  food_drink_items?: Array<{ food_drink_id: string; quantity: number }>;
  movie_showtime_id: string;
  status: "pending";
}


export interface CreateInvoiceResponse {
  invoice_id: string;
  total_amount: number;
  use_score: number;
  add_score: number;
  booking_date: string;
  status: string;
}

export interface HoldSeatsResponse {
  seat_id: number;
  seat_code: string;
  seat_type_name: string;
  price: number;
  status: string;
  expire_time: string;
}

export interface ReleaseSeatResponse {
  seat_id: number;
  status: string;
}

export interface VnpayPaymentResponse {
  paymentUrl: string;
}

// Interface cho thông tin chi tiết invoice
export interface InvoiceDetails {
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
    BANNER_URL: string;
    RATING: number;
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
  food_drinks: Array<{
    FOOD_DRINK_ID: number;
    QUANTITY: number;
    FOOD_DRINK_NAME: string;
    DESCRIPTION: string;
    PRICE: number;
    IMAGE_URL: string;
    CATEGORY: string;
    TOTAL_PRICE: number;
  }>;
  promotion: {
    PROMOTION_ID: string;
    PROMOTION_NAME: string;
    DESCRIPTION: string;
    DISCOUNT_PERCENT: number;
    DISCOUNT_AMOUNT: number;
    MIN_AMOUNT: number;
    MAX_DISCOUNT: number;
    START_DATE: string;
    END_DATE: string;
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

// Booking Service
export const bookingService = {
  // Lấy danh sách booking với phân trang
  getBookings: async (
    filters?: BookingFilters
  ): Promise<PaginatedResponse<Booking>> => {
    const params = new URLSearchParams();
    if (filters?.status) params.append("status", filters.status);
    if (filters?.paymentStatus)
      params.append("paymentStatus", filters.paymentStatus);
    if (filters?.startDate) params.append("startDate", filters.startDate);
    if (filters?.endDate) params.append("endDate", filters.endDate);
    if (filters?.page) params.append("page", filters.page.toString());
    if (filters?.limit) params.append("limit", filters.limit.toString());

    const response = await apiClient.get(`/bookings?${params.toString()}`);
    return response.data;
  },

  // Lấy chi tiết booking theo ID
  getBookingById: async (id: string): Promise<ApiResponse<Booking>> => {
    const response = await apiClient.get(`/bookings/${id}`);
    return response.data;
  },

  // Tạo booking mới
  createBooking: async (
    data: CreateBookingRequest
  ): Promise<ApiResponse<Booking>> => {
    const response = await apiClient.post("/bookings", data);
    return response.data;
  },

  // Cập nhật trạng thái booking
  updateBookingStatus: async (
    id: string,
    status: Booking["status"]
  ): Promise<ApiResponse<Booking>> => {
    const response = await apiClient.put(`/bookings/${id}/status`, { status });
    return response.data;
  },

  // Hủy booking
  cancelBooking: async (id: string): Promise<ApiResponse<void>> => {
    const response = await apiClient.delete(`/bookings/${id}`);
    return response.data;
  },

  // Lấy booking của user hiện tại
  getMyBookings: async (
    filters?: BookingFilters
  ): Promise<PaginatedResponse<Booking>> => {
    const params = new URLSearchParams();
    if (filters?.status) params.append("status", filters.status);
    if (filters?.paymentStatus)
      params.append("paymentStatus", filters.paymentStatus);
    if (filters?.startDate) params.append("startDate", filters.startDate);
    if (filters?.endDate) params.append("endDate", filters.endDate);
    if (filters?.page) params.append("page", filters.page.toString());
    if (filters?.limit) params.append("limit", filters.limit.toString());

    const response = await apiClient.get(
      `/bookings/my-bookings?${params.toString()}`
    );
    return response.data;
  },

  // Thanh toán booking
  processPayment: async (
    bookingId: string,
    paymentData: {
      paymentMethod: string;
      cardNumber?: string;
      expiryDate?: string;
      cvv?: string;
    }
  ): Promise<ApiResponse<{ success: boolean; transactionId: string }>> => {
    const response = await apiClient.post(
      `/bookings/${bookingId}/payment`,
      paymentData
    );
    return response.data;
  },

  // Tạo invoice mới (booking)
  createInvoice: async (
    data: CreateInvoiceRequest
  ): Promise<ApiResponse<CreateInvoiceResponse>> => {
    const response = await apiClient.post("/invoices", data);
    return response.data;
  },

  // Hold ghế cho user (sau khi tạo invoice)
  holdSeats: async (
    movieShowtimeId: string,
    seatIds: number[]
  ): Promise<ApiResponse<HoldSeatsResponse[]>> => {
    const response = await apiClient.post(
      `/invoices/${movieShowtimeId}/hold-seats`,
      { seat_ids: seatIds }
    );
    return response.data;
  },

  // Tạo link thanh toán VNPAY
  createVnpayPayment: async (
    invoiceId: string,
    locale: string = "vn"
  ): Promise<ApiResponse<{ paymentUrl: string }>> => {
    const response = await apiClient.post("/payments/vnpay/create", {
      invoiceId,
      locale,
    });
    return response.data;
  },

  // Cập nhật trạng thái invoice
  updateInvoiceStatus: async (
    invoiceId: string,
    payload: UpdateInvoiceStatusPayload // <-- Thay đổi tham số thứ hai thành một object payload
  ): Promise<ApiResponse<any>> => {
    // Truyền thẳng payload vào request
    const response = await apiClient.put(
      `/invoices/${invoiceId}/status`,
      payload
    );
    return response.data;
  },

  // Đánh dấu ghế đã booked (sau khi thanh toán thành công)
  setSeatsBooked: async (invoiceId: string): Promise<ApiResponse<any>> => {
    const response = await apiClient.put(`/invoices/${invoiceId}/seats/booked`);
    return response.data;
  },

  // Đánh dấu ghế available (sau khi thanh toán thất bại)
  setSeatsAvailable: async (invoiceId: string): Promise<ApiResponse<any>> => {
    const response = await apiClient.put(
      `/invoices/${invoiceId}/seats/available`
    );
    return response.data;
  },

  // Release ghế (sử dụng API mới)
  releaseSeat: async (seatId: number): Promise<ApiResponse<ReleaseSeatResponse>> => {
    const response = await apiClient.put(`/booking/seats/${seatId}/release`);
    return response.data;
  },

  // Release nhiều ghế cùng lúc
  releaseSeats: async (seatIds: number[]): Promise<ApiResponse<ReleaseSeatResponse[]>> => {
    const promises = seatIds.map(seatId => 
      apiClient.put(`/booking/seats/${seatId}/release`)
    );
    const responses = await Promise.all(promises);
    return {
      success: true,
      data: responses.map(res => res.data.data)
    };
  },

  // Cập nhật inventory nếu có bắp nước
  updateInventory: async (invoiceId: string): Promise<ApiResponse<any>> => {
    const response = await apiClient.put(`/invoices/${invoiceId}/inventory`);
    return response.data;
  },

  // Lấy thông tin chi tiết invoice theo ID
  getInvoiceDetails: async (
    invoiceId: string
  ): Promise<ApiResponse<InvoiceDetails>> => {
    const response = await apiClient.get(`/invoices/${invoiceId}/details`);
    return response.data;
  },
  getInvoices: async (
    filters?: InvoiceFilters
  ): Promise<PaginatedResponse<InvoiceListItem>> => {
    const response = await apiClient.get("/invoices", { params: filters });
    return response.data;
  },
};

export default bookingService;
