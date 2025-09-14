import { apiClient } from "@/services/api";
import type {
  CreatePromotionRequest,
  Promotion,
  UpdatePromotionRequest,
} from "../types";

// Lấy danh sách khuyến mãi
export const getPromotions = async (): Promise<Promotion[]> => {
  const res = await apiClient.get("/promotions");
  // BE trả về { success, message, data }
  return res.data.data;
};

// Lấy chi tiết khuyến mãi
export const getPromotionById = async (id: string): Promise<Promotion> => {
  const res = await apiClient.get(`/promotions/${id}`);
  return res.data.data;
};

// Tạo mới khuyến mãi
export const createPromotion = async (
  data: CreatePromotionRequest
): Promise<Promotion> => {
  const res = await apiClient.post("/promotions", data);
  return res.data.data;
};

// Cập nhật khuyến mãi
export const updatePromotion = async (
  id: string,
  data: UpdatePromotionRequest
): Promise<Promotion> => {
  const res = await apiClient.put(`/promotions/${id}`, data);
  return res.data.data;
};

// Xóa khuyến mãi
export const deletePromotion = async (id: string): Promise<void> => {
  await apiClient.delete(`/promotions/${id}`);
};
