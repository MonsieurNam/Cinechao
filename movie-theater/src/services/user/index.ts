import type { ApiResponse, PaginatedResponse } from "../api";
import { apiClient } from "../api";

// Types cho user
export interface User {
  id: string;
  email: string;
  fullName: string;
  phoneNumber: string;
  role: "member" | "employee" | "admin";
  status: "active" | "inactive" | "banned";
  dateOfBirth?: string;
  address?: string;
  points: number;
  createdAt: string;
  updatedAt: string;
}

export interface CreateUserRequest {
  email: string;
  password: string;
  fullName: string;
  phoneNumber: string;
  role: "member" | "employee" | "admin";
  dateOfBirth?: string;
  address?: string;
}

export interface UpdateUserRequest
  extends Partial<Omit<CreateUserRequest, "password">> {
  id: string;
  password?: string;
}

export interface UserFilters {
  role?: "member" | "employee" | "admin";
  status?: "active" | "inactive" | "banned";
  search?: string;
  page?: number;
  limit?: number;
}

// User Service
export const userService = {
  // Lấy danh sách user với phân trang (Admin only)
  getUsers: async (filters?: UserFilters): Promise<PaginatedResponse<User>> => {
    const params = new URLSearchParams();
    if (filters?.role) params.append("role", filters.role);
    if (filters?.status) params.append("status", filters.status);
    if (filters?.search) params.append("search", filters.search);
    if (filters?.page) params.append("page", filters.page.toString());
    if (filters?.limit) params.append("limit", filters.limit.toString());

    const response = await apiClient.get(`/users?${params.toString()}`);
    return response.data;
  },

  // Lấy chi tiết user theo ID
  getUserById: async (id: string): Promise<ApiResponse<User>> => {
    const response = await apiClient.get(`/users/${id}`);
    return response.data;
  },

  // Tạo user mới (Admin only)
  createUser: async (data: CreateUserRequest): Promise<ApiResponse<User>> => {
    const response = await apiClient.post("/users", data);
    return response.data;
  },

  // Cập nhật user
  updateUser: async (data: UpdateUserRequest): Promise<ApiResponse<User>> => {
    const { id, ...updateData } = data;
    const response = await apiClient.put(`/users/${id}`, updateData);
    return response.data;
  },

  // Xóa user (Admin only)
  deleteUser: async (id: string): Promise<ApiResponse<void>> => {
    const response = await apiClient.delete(`/users/${id}`);
    return response.data;
  },

  // Cập nhật trạng thái user (Admin only)
  updateUserStatus: async (
    id: string,
    status: User["status"]
  ): Promise<ApiResponse<User>> => {
    const response = await apiClient.put(`/users/${id}/status`, { status });
    return response.data;
  },

  // Lấy thông tin profile của user hiện tại
  getMyProfile: async (): Promise<ApiResponse<User>> => {
    const response = await apiClient.get("/users/member/profile");
    return response.data;
  },

  // Cập nhật profile của user hiện tại
  updateMyProfile: async (
    data: Partial<Omit<CreateUserRequest, "password" | "role">>
  ): Promise<ApiResponse<User>> => {
    const response = await apiClient.put("/users/member/profile", data);
    return response.data;
  },

  // Lấy lịch sử điểm của user
  getPointHistory: async (
    userId: string
  ): Promise<
    ApiResponse<
      Array<{
        id: string;
        points: number;
        type: "earned" | "spent";
        description: string;
        createdAt: string;
      }>
    >
  > => {
    const response = await apiClient.get(`/users/${userId}/point-history`);
    return response.data;
  },

  // Cập nhật điểm cho user (Admin only)
  updateUserPoints: async (
    userId: string,
    points: number,
    reason: string
  ): Promise<ApiResponse<User>> => {
    const response = await apiClient.put(`/users/${userId}/points`, {
      points,
      reason,
    });
    return response.data;
  },

  // Lấy thông tin profile của user hiện tại
  getAccountProfile: async (): Promise<ApiResponse<any>> => {
    const response = await apiClient.get("/users/member/profile");
    return response.data;
  },
};

export * from "./purchaseHistoryService";
export default userService;
