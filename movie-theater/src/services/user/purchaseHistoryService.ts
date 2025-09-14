/* eslint-disable @typescript-eslint/no-explicit-any */
import type { InvoiceListItem } from "@/types/invoice";
import { apiClient } from "../api";

// Interface cho API response /invoices/user/{account_id}
export interface InvoiceListResponse {
  success: boolean;
  data: InvoiceListItem[];
  pagination: {
    totalItems: number;
    totalPages: number;
    currentPage: number;
  };
}

// Types cho Purchase History API (cập nhật theo API specification mới)
export interface PurchaseHistoryInvoice {
  INVOICE_ID: string;
  ACCOUNT_ID: string;
  BOOKING_DATE: string; // ISO string: "2025-07-26T03:49:10.056Z"
  TOTAL_AMOUNT: number;
  USE_SCORE: number;
  ADD_SCORE: number;
  PAYMENT_METHOD: string;
  STATUS: string;
  customer_name: string;
  customer_email: string;
  customer_phone: string;
}

export interface PurchaseHistoryMovie {
  MOVIE_ID: string;
  MOVIE_NAME_ENGLISH: string;
  DIRECTOR: string;
  ACTOR: string;
  DURATION: number;
  AGE_RATING: string;
  POSTER_URL: string;
  VERSION_NAME: string;
  COMPANY_NAME: string;
}

export interface PurchaseHistoryShowtime {
  MOVIE_SHOWTIME_ID: number;
  START_TIME: string; // ISO string: "2025-07-26T03:49:10.056Z"
  END_TIME: string; // ISO string: "2025-07-26T03:49:10.056Z"
  ROOM_NAME: string;
  ROOM_TYPE: string;
}

export interface PurchaseHistorySeat {
  SEAT_ID: number;
  SEAT_CODE: string;
  SEAT_TYPE_NAME: string;
  PRICE: number;
}

export interface PurchaseHistoryFoodDrink {
  FOOD_DRINK_ID: number;
  FOOD_DRINK_NAME: string;
  QUANTITY: number;
  PRICE: number;
  TOTAL_PRICE: number;
  IMAGE_URL: string;
}

export interface PurchaseHistoryPromotion {
  PROMOTION_NAME: string;
  DISCOUNT_AMOUNT: number;
}

export interface PurchaseHistoryGenre {
  GENRES_NAME: string;
}

export interface PurchaseHistorySummary {
  total_seat_price: number;
  total_food_drink_price: number;
  subtotal: number;
  discount_amount: number;
  score_used: number;
  score_earned: number;
  final_amount: number;
  total_seats: number;
  total_food_drink_items: number;
}

export interface PurchaseHistoryDetails {
  invoice: PurchaseHistoryInvoice;
  movie: PurchaseHistoryMovie;
  showtime: PurchaseHistoryShowtime;
  seats: PurchaseHistorySeat[];
  food_drinks: PurchaseHistoryFoodDrink[];
  promotion: PurchaseHistoryPromotion;
  genres: PurchaseHistoryGenre[];
  summary: PurchaseHistorySummary;
}

export interface PurchaseHistoryAPIResponse {
  success: boolean;
  data?: PurchaseHistoryDetails;
  error?: string;
}

// Transform data từ API sang format hiển thị trong table
export interface TransformedPurchaseHistory {
  id: string;
  movie: string;
  date: string;
  time: string;
  startTime: string; // Thêm giờ bắt đầu thực từ API
  endTime: string; // Thêm giờ kết thúc thực từ API
  seat: string;
  ticketType: string;
  price: string;
  cinema: string;
  poster: string;
  status: string;
  details: PurchaseHistoryDetails; // Thêm để lưu chi tiết đầy đủ
}

// Hàm transform dữ liệu từ invoice details đầy đủ
export function transformPurchaseHistoryData(
  data: PurchaseHistoryDetails
): TransformedPurchaseHistory {
  // Format ngày từ ISO string (2025-07-26T03:49:10.056Z)
  const bookingDate = new Date(data.invoice.BOOKING_DATE);
  const showtimeStart = new Date(data.showtime.START_TIME);
  const showtimeEnd = new Date(data.showtime.END_TIME);

  // Format seats
  const seatCodes = data.seats.map((seat) => seat.SEAT_CODE).join(", ");

  // Format price với VND
  const formattedPrice =
    new Intl.NumberFormat("vi-VN").format(data.invoice.TOTAL_AMOUNT) + " VND";

  return {
    id: data.invoice.INVOICE_ID,
    movie: data.movie.MOVIE_NAME_ENGLISH,
    date: bookingDate.toLocaleDateString("vi-VN"),
    time: showtimeStart.toLocaleTimeString("vi-VN", {
      hour: "2-digit",
      minute: "2-digit",
    }),
    startTime: showtimeStart.toLocaleTimeString("vi-VN", {
      hour: "2-digit",
      minute: "2-digit",
    }),
    endTime: showtimeEnd.toLocaleTimeString("vi-VN", {
      hour: "2-digit",
      minute: "2-digit",
    }),
    seat: seatCodes,
    ticketType: data.movie.VERSION_NAME,
    price: formattedPrice,
    cinema: `${data.showtime.ROOM_NAME} (${data.showtime.ROOM_TYPE})`,
    poster: data.movie.POSTER_URL,
    status: data.invoice.STATUS.toLowerCase(), // Chuyển về lowercase để match với UI
    details: data,
  };
}

// Hàm tạo fallback data từ invoice list item (khi không lấy được chi tiết)
export function createFallbackPurchaseHistoryData(
  item: InvoiceListItem
): TransformedPurchaseHistory {
  // Format ngày từ string "2025-07-26 10:58:37"
  const bookingDate = new Date(item.BOOKING_DATE);

  // Format price với VND
  const formattedPrice =
    new Intl.NumberFormat("vi-VN").format(item.TOTAL_AMOUNT) + " VND";

  return {
    id: item.INVOICE_ID,
    movie: item.movie_name,
    date: bookingDate.toLocaleDateString("vi-VN"),
    time: "N/A", // Không có thông tin showtime
    startTime: "N/A", // Không có thông tin showtime start
    endTime: "N/A", // Không có thông tin showtime end
    seat: "N/A", // Không có thông tin ghế
    ticketType: "N/A", // Không có thông tin version
    price: formattedPrice,
    cinema: "N/A", // Không có thông tin phòng
    poster:
      item.movie_poster || "https://via.placeholder.com/48x64?text=No+Image", // Sử dụng poster từ API hoặc fallback
    status: (item.STATUS || "pending").toLowerCase(),
    details: null as any, // Không có chi tiết đầy đủ
  };
}

// Service functions
export const purchaseHistoryService = {
  // Lấy chi tiết purchase history theo invoice ID
  getPurchaseHistoryDetails: async (
    invoiceId: string
  ): Promise<{
    success: boolean;
    data?: PurchaseHistoryDetails;
    error?: string;
  }> => {
    try {
      console.log(`🔍 Fetching details for invoice: ${invoiceId}`);
      const response = await apiClient.get<PurchaseHistoryAPIResponse>(
        `/invoices/${invoiceId}/details`
      );

      console.log(`✅ API response for ${invoiceId}:`, response.data);

      if (response.data.success && response.data.data) {
        return {
          success: true,
          data: response.data.data,
        };
      } else {
        console.warn(
          `❌ API returned success=false for ${invoiceId}:`,
          response.data
        );
        return {
          success: false,
          error:
            response.data.error || "Failed to fetch purchase history details",
        };
      }
    } catch (error: any) {
      console.error(`❌ Purchase history fetch error for ${invoiceId}:`, error);
      return {
        success: false,
        error:
          error.response?.data?.message || error.message || "Network error",
      };
    }
  },

  // Lấy danh sách invoice IDs và data của user từ API thật
  getUserInvoiceIds: async (
    accountId: string
  ): Promise<{
    success: boolean;
    data?: string[];
    invoiceItems?: InvoiceListItem[]; // Thêm để có thể tạo fallback data
    error?: string;
  }> => {
    try {
      console.log("🔍 Fetching user invoice IDs from API...");
      console.log("📋 Using account ID:", accountId);

      // Gọi API thật để lấy danh sách invoices của user theo account_id
      const response = await apiClient.get<InvoiceListResponse>(
        `/invoices/user/${accountId}?page=1&limit=100`
      );

      console.log("✅ Invoice list API response:", response.data);

      if (response.data.success && response.data.data) {
        // Extract invoice IDs từ response
        const invoiceIds: string[] = response.data.data.map(
          (item: any) => item.INVOICE_ID
        );

        console.log("✅ Extracted invoice IDs:", invoiceIds);

        return {
          success: true,
          data: invoiceIds,
          invoiceItems: response.data.data, // Trả về cả items để tạo fallback
        };
      } else {
        console.warn("❌ API returned success=false:", response.data);
        return {
          success: false,
          error: "Failed to fetch user invoices",
        };
      }
    } catch (error: any) {
      console.error("❌ Failed to fetch user invoice IDs:", error);
      return {
        success: false,
        error:
          error.response?.data?.message ||
          error.message ||
          "Failed to fetch invoice IDs",
      };
    }
  },

  // Lấy tất cả purchase history của user
  getAllUserPurchaseHistory: async (
    accountId: string
  ): Promise<{
    success: boolean;
    data?: TransformedPurchaseHistory[];
    error?: string;
  }> => {
    try {
      console.log("🔍 Starting getAllUserPurchaseHistory...");
      console.log("📋 Using account ID:", accountId);

      // Bước 1: Lấy danh sách invoice IDs và items
      const invoiceIdsResult = await purchaseHistoryService.getUserInvoiceIds(
        accountId
      );

      if (
        !invoiceIdsResult.success ||
        !invoiceIdsResult.data ||
        !invoiceIdsResult.invoiceItems
      ) {
        console.error("❌ Failed to get invoice IDs:", invoiceIdsResult.error);
        return {
          success: false,
          error: invoiceIdsResult.error || "Failed to get invoice IDs",
        };
      }

      console.log(
        `✅ Got ${invoiceIdsResult.data.length} invoice IDs, attempting to fetch details...`
      );

      // Bước 2: Lấy chi tiết cho từng invoice (với fallback)
      const detailsPromises = invoiceIdsResult.data.map((invoiceId) =>
        purchaseHistoryService.getPurchaseHistoryDetails(invoiceId)
      );

      const detailsResults = await Promise.allSettled(detailsPromises);

      // Bước 3: Transform và filter successful results, sử dụng fallback nếu cần
      const transformedHistory: TransformedPurchaseHistory[] = [];
      let successCount = 0;
      let fallbackCount = 0;

      detailsResults.forEach((result, index) => {
        const invoiceId = invoiceIdsResult.data![index];
        const invoiceItem = invoiceIdsResult.invoiceItems!.find(
          (item) => item.INVOICE_ID === invoiceId
        );

        if (
          result.status === "fulfilled" &&
          result.value.success &&
          result.value.data
        ) {
          console.log(`✅ Successfully fetched details for ${invoiceId}`);
          const transformed = transformPurchaseHistoryData(result.value.data);
          transformedHistory.push(transformed);
          successCount++;
        } else if (invoiceItem) {
          console.warn(
            `⚠️ Failed to fetch details for ${invoiceId}, using fallback data from invoice list`
          );
          const fallbackData = createFallbackPurchaseHistoryData(invoiceItem);
          transformedHistory.push(fallbackData);
          fallbackCount++;
        } else {
          console.error(`❌ No data available for ${invoiceId}, skipping`);
        }
      });

      console.log(
        `📊 Fetch summary: ${successCount} success, ${fallbackCount} fallback, ${
          detailsResults.length - successCount - fallbackCount
        } skipped out of ${invoiceIdsResult.data.length} total`
      );

      // Sắp xếp theo ngày mới nhất (có thể xử lý cả detailed và fallback data)
      if (transformedHistory.length > 0) {
        transformedHistory.sort((a, b) => {
          // Lấy booking date từ cả hai loại data structure
          const getBookingDate = (item: TransformedPurchaseHistory): Date => {
            if (item.details && item.details.invoice) {
              // Full details data
              return new Date(item.details.invoice.BOOKING_DATE);
            } else {
              // Fallback data - parse từ date string
              return new Date(item.date.split("/").reverse().join("-")); // Convert dd/mm/yyyy to yyyy-mm-dd
            }
          };

          return getBookingDate(b).getTime() - getBookingDate(a).getTime();
        });
      }

      return {
        success: true,
        data: transformedHistory,
      };
    } catch (error: any) {
      console.error("❌ Get all purchase history error:", error);
      return {
        success: false,
        error: error.message || "Failed to fetch purchase history",
      };
    }
  },
};

export default purchaseHistoryService;
