/* eslint-disable @typescript-eslint/no-explicit-any */
//\src\services\auth\index.ts
// /* eslint-disable @typescript-eslint/no-explicit-any */
import { apiClient } from "../api";
import type { ApiResponse } from "../api/index";

// Types cho authentication
export interface LoginRequest {
  username: string;
  password: string;
}

export interface RegisterRequest {
  username: string;
  email: string;
  password: string;
  confirmPassword: string;
  fullName: string;
  phoneNumber: string;
  role?: "member" | "employee" | "admin" | string;
}

export interface AuthResponse {
  [x: string]: any;
  accessToken: string;
  refreshToken: string;
  user: {
    account_id: string;
    username: string;
    email: string;
    full_name: string;
    phone_number: string | null;
    address_detail: string | null;
    created_at: string;
    role_id: number;
    status: number;
    role: {
      role_id: number;
      role_name: string;
    };
  };
}

export interface ForgotPasswordRequest {
  email: string;
}

export interface ResetPasswordRequest {
  email: string;
  otp: string;
  newPassword: string;
}

// Auth Service
export const authService = {
  // Đăng nhập
  login: async (data: LoginRequest): Promise<ApiResponse<AuthResponse>> => {
    try {
      const response = await apiClient.post("/auth/login", data);
      return response.data;
    } catch (error: any) {
      // Xử lý lỗi từ backend
      if (error.response?.data?.message) {
        throw new Error(error.response.data.message);
      }
      throw new Error("Login failed. Please try again.");
    }
  },

  // Đăng ký
  register: async (
    data: RegisterRequest
  ): Promise<ApiResponse<AuthResponse>> => {
    try {
      const response = await apiClient.post("/auth/register", data);
      return response.data;
    } catch (error: any) {
      // Xử lý lỗi từ backend
      if (error.response?.data?.message) {
        throw new Error(error.response.data.message);
      }
      throw new Error("Registration failed. Please try again.");
    }
  },

  // Đăng xuất
  logout: async (): Promise<ApiResponse<void>> => {
    try {
      const response = await apiClient.post("/auth/logout");
      return response.data;
    } catch (error: any) {
      // Vẫn logout local ngay cả khi API fail
      throw new Error("Logout failed.");
    }
  },

  // Quên mật khẩu
  forgotPassword: async (
    data: ForgotPasswordRequest
  ): Promise<ApiResponse<void>> => {
    try {
      const response = await apiClient.post("/auth/forgot-password", data);
      return response.data;
    } catch (error: any) {
      // Xử lý lỗi từ backend
      if (error.response?.data?.message) {
        throw new Error(error.response.data.message);
      }
      throw new Error("Failed to send reset email. Please try again.");
    }
  },

  // Reset mật khẩu
  resetPassword: async (
    data: ResetPasswordRequest
  ): Promise<ApiResponse<void>> => {
    try {
      const response = await apiClient.post("/auth/reset-password", data);
      return response.data;
    } catch (error: any) {
      // Xử lý lỗi từ backend
      if (error.response?.data?.message) {
        throw new Error(error.response.data.message);
      }
      throw new Error("Password reset failed. Please try again.");
    }
  },

  // Refresh token
  refreshToken: async (): Promise<ApiResponse<{ accessToken: string }>> => {
    try {
      const response = await apiClient.post("/auth/refresh-token");
      return response.data;
    } catch (error: any) {
      // Xử lý lỗi từ backend
      if (error.response?.data?.message) {
        throw new Error(error.response.data.message);
      }
      throw new Error("Token refresh failed.");
    }
  },

  // Lấy thông tin user hiện tại (dựa trên role)
  getCurrentUser: async (): Promise<ApiResponse<unknown>> => {
    const token = localStorage.getItem("accessToken");
    if (!token) {
      throw new Error("No access token found");
    }

    try {
      const { jwtDecode } = await import("jwt-decode");
      const decoded = jwtDecode(token) as Record<string, unknown>;
      const role = typeof decoded.role === "string" ? decoded.role : "member";

      console.log("🔍 getCurrentUser - JWT decoded:", decoded);
      console.log("🔍 getCurrentUser - Role:", role);

      if (role === "member") {
        console.log("🔍 getCurrentUser - Calling /users/member/profile");
        const response = await apiClient.get("/users/member/profile");
        return response.data;
      } else {
        console.warn("⚠️ getCurrentUser - Not a member, role:", role);
        throw new Error(
          `getCurrentUser is for members only. Current role: ${role}`
        );
      }
    } catch (error) {
      console.error("❌ getCurrentUser error:", error);
      throw error;
    }
  },

  // Lấy thông tin user hiện tại (dành cho admin/employee)
  getCurrentUserEmployeeOrAdmin: async (): Promise<ApiResponse<unknown>> => {
    const token = localStorage.getItem("accessToken");
    if (!token) {
      throw new Error("No access token found");
    }

    try {
      const { jwtDecode } = await import("jwt-decode");
      const decoded = jwtDecode(token) as Record<string, unknown>;
      const role = typeof decoded.role === "string" ? decoded.role : "member";

      console.log("🔍 getCurrentUserEmployeeOrAdmin - JWT decoded:", decoded);
      console.log("🔍 getCurrentUserEmployeeOrAdmin - Role:", role);

      if (role === "admin" || role === "employee") {
        console.log(
          "🔍 getCurrentUserEmployeeOrAdmin - Calling /users/profile"
        );
        const response = await apiClient.get("/users/profile");
        return response.data;
      } else {
        console.warn(
          "⚠️ getCurrentUserEmployeeOrAdmin - Not admin/employee, role:",
          role
        );
        throw new Error("Not allowed: only admin/employee can call this API");
      }
    } catch (error) {
      console.error("❌ getCurrentUserEmployeeOrAdmin error:", error);
      throw error;
    }
  },

  // Đổi mật khẩu
  changePassword: async (data: {
    currentPassword: string;
    newPassword: string;
    confirmPassword: string;
  }): Promise<ApiResponse<void>> => {
    try {
      const response = await apiClient.put("/auth/change-password", data);
      return response.data;
    } catch (error: any) {
      // Xử lý lỗi từ backend
      if (error.response?.data?.message) {
        throw new Error(error.response.data.message);
      }
      throw new Error("Password change failed. Please try again.");
    }
  },
};

export default authService;
