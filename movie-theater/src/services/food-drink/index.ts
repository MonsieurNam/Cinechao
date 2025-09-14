import type { ApiResponse, PaginatedResponse } from "../api";
import { apiClient } from "../api";

// Types cho food and drink
export interface FoodDrink {
  id: string;
  name: string;
  description: string;
  price: number;
  category: "food" | "drink" | "snack" | "combo";
  imageUrl: string;
  status: "available" | "unavailable";
  stock: number;
  createdAt: string;
  updatedAt: string;
}

export interface CreateFoodDrinkRequest {
  name: string;
  description: string;
  price: number;
  category: "food" | "drink" | "snack" | "combo";
  imageUrl: string;
  stock: number;
}

export interface UpdateFoodDrinkRequest
  extends Partial<CreateFoodDrinkRequest> {
  id: string;
}

export interface FoodDrinkFilters {
  category?: "food" | "drink" | "snack" | "combo";
  status?: "available" | "unavailable";
  search?: string;
  page?: number;
  limit?: number;
}

// Food & Drink Service
export const foodDrinkService = {
  // Lấy danh sách đồ ăn thức uống với phân trang
  getFoodDrinks: async (
    filters?: FoodDrinkFilters
  ): Promise<PaginatedResponse<FoodDrink>> => {
    const params = new URLSearchParams();
    if (filters?.category) params.append("category", filters.category);
    if (filters?.status) params.append("status", filters.status);
    if (filters?.search) params.append("search", filters.search);
    if (filters?.page) params.append("page", filters.page.toString());
    if (filters?.limit) params.append("limit", filters.limit.toString());

    const response = await apiClient.get(`/food-drinks?${params.toString()}`);
    return response.data;
  },

  // Lấy chi tiết đồ ăn thức uống theo ID
  getFoodDrinkById: async (id: string): Promise<ApiResponse<FoodDrink>> => {
    const response = await apiClient.get(`/food-drinks/${id}`);
    return response.data;
  },

  // Tạo đồ ăn thức uống mới
  createFoodDrink: async (
    data: CreateFoodDrinkRequest
  ): Promise<ApiResponse<FoodDrink>> => {
    const response = await apiClient.post("/food-drinks", data);
    return response.data;
  },

  // Cập nhật đồ ăn thức uống
  updateFoodDrink: async (
    data: UpdateFoodDrinkRequest
  ): Promise<ApiResponse<FoodDrink>> => {
    const { id, ...updateData } = data;
    const response = await apiClient.put(`/food-drinks/${id}`, updateData);
    return response.data;
  },

  // Xóa đồ ăn thức uống
  deleteFoodDrink: async (id: string): Promise<ApiResponse<void>> => {
    const response = await apiClient.delete(`/food-drinks/${id}`);
    return response.data;
  },

  // Cập nhật trạng thái đồ ăn thức uống
  updateFoodDrinkStatus: async (
    id: string,
    status: FoodDrink["status"]
  ): Promise<ApiResponse<FoodDrink>> => {
    const response = await apiClient.put(`/food-drinks/${id}/status`, {
      status,
    });
    return response.data;
  },

  // Cập nhật số lượng tồn kho
  updateStock: async (
    id: string,
    stock: number
  ): Promise<ApiResponse<FoodDrink>> => {
    const response = await apiClient.put(`/food-drinks/${id}/stock`, { stock });
    return response.data;
  },

  // Lấy danh sách đồ ăn thức uống theo danh mục
  getFoodDrinksByCategory: async (
    category: FoodDrink["category"]
  ): Promise<ApiResponse<FoodDrink[]>> => {
    const response = await apiClient.get(`/food-drinks/category/${category}`);
    return response.data;
  },

  // Lấy danh sách đồ ăn thức uống có sẵn
  getAvailableFoodDrinks: async (): Promise<ApiResponse<FoodDrink[]>> => {
    const response = await apiClient.get("/food-drinks/available");
    return response.data;
  },

  // Upload hình ảnh đồ ăn thức uống
  uploadImage: async (file: File): Promise<ApiResponse<{ url: string }>> => {
    const formData = new FormData();
    formData.append("image", file);

    const response = await apiClient.post(
      "/food-drinks/upload-image",
      formData,
      {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      }
    );
    return response.data;
  },
};

export default foodDrinkService;
