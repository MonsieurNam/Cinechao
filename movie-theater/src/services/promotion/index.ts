import type { ApiResponse, PaginatedResponse } from "../api";
import { apiClient } from "../api";

// Types cho promotion
export interface Promotion {
  id: string;
  name: string;
  description: string;
  discountType: "percentage" | "fixed";
  discountValue: number;
  minAmount?: number;
  maxDiscount?: number;
  startDate: string;
  endDate: string;
  status: "active" | "inactive" | "expired";
  usageLimit?: number;
  usedCount: number;
  applicableTo: "all" | "movies" | "food_drinks" | "specific_items";
  applicableItems?: string[];
  createdAt: string;
  updatedAt: string;
}

export interface CreatePromotionRequest {
  name: string;
  description: string;
  discountType: "percentage" | "fixed";
  discountValue: number;
  minAmount?: number;
  maxDiscount?: number;
  startDate: string;
  endDate: string;
  usageLimit?: number;
  applicableTo: "all" | "movies" | "food_drinks" | "specific_items";
  applicableItems?: string[];
}

export interface UpdatePromotionRequest
  extends Partial<CreatePromotionRequest> {
  id: string;
}

export interface PromotionFilters {
  status?: "active" | "inactive" | "expired";
  discountType?: "percentage" | "fixed";
  search?: string;
  page?: number;
  limit?: number;
}

// Promotion Service
export const promotionService = {
  // Lấy danh sách khuyến mãi với phân trang
  getPromotions: async (
    filters?: PromotionFilters
  ): Promise<PaginatedResponse<Promotion>> => {
    const params = new URLSearchParams();
    if (filters?.status) params.append("status", filters.status);
    if (filters?.discountType)
      params.append("discountType", filters.discountType);
    if (filters?.search) params.append("search", filters.search);
    if (filters?.page) params.append("page", filters.page.toString());
    if (filters?.limit) params.append("limit", filters.limit.toString());

    const response = await apiClient.get(`/promotions?${params.toString()}`);
    return response.data;
  },

  // Lấy chi tiết khuyến mãi theo ID
  getPromotionById: async (id: string): Promise<ApiResponse<Promotion>> => {
    const response = await apiClient.get(`/promotions/${id}`);
    return response.data;
  },

  // Tạo khuyến mãi mới
  createPromotion: async (
    data: CreatePromotionRequest
  ): Promise<ApiResponse<Promotion>> => {
    const response = await apiClient.post("/promotions", data);
    return response.data;
  },

  // Cập nhật khuyến mãi
  updatePromotion: async (
    data: UpdatePromotionRequest
  ): Promise<ApiResponse<Promotion>> => {
    const { id, ...updateData } = data;
    const response = await apiClient.put(`/promotions/${id}`, updateData);
    return response.data;
  },

  // Xóa khuyến mãi
  deletePromotion: async (id: string): Promise<ApiResponse<void>> => {
    const response = await apiClient.delete(`/promotions/${id}`);
    return response.data;
  },

  // Cập nhật trạng thái khuyến mãi
  updatePromotionStatus: async (
    id: string,
    status: Promotion["status"]
  ): Promise<ApiResponse<Promotion>> => {
    const response = await apiClient.put(`/promotions/${id}/status`, {
      status,
    });
    return response.data;
  },

  // Lấy danh sách khuyến mãi đang hoạt động
  getActivePromotions: async (): Promise<ApiResponse<Promotion[]>> => {
    const response = await apiClient.get("/promotions/active");
    return response.data;
  },

  // Kiểm tra khuyến mãi có hợp lệ không
  validatePromotion: async (
    promotionId: string,
    amount: number
  ): Promise<
    ApiResponse<{
      isValid: boolean;
      discountAmount: number;
      finalAmount: number;
      message?: string;
    }>
  > => {
    const response = await apiClient.post(
      `/promotions/${promotionId}/validate`,
      { amount }
    );
    return response.data;
  },

  // Áp dụng khuyến mãi
  applyPromotion: async (
    promotionId: string,
    bookingId: string
  ): Promise<
    ApiResponse<{
      success: boolean;
      discountAmount: number;
      finalAmount: number;
    }>
  > => {
    const response = await apiClient.post(`/promotions/${promotionId}/apply`, {
      bookingId,
    });
    return response.data;
  },
};

export default promotionService;
