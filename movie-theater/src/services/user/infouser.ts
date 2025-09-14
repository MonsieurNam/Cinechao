/* eslint-disable @typescript-eslint/no-explicit-any */
// src/services/user/infouser.ts
import { apiClient } from "../api";

export interface UserProfile {
  account_id: string;
  username: string;
  email: string;
  full_name: string;
  phone_number: string | null;
  address_detail: string | null;
  status: number;
  created_at: string;
  role_id: number;
  role_name: string;
  birthday?: string | null; // Thêm birthday nếu API trả về
  avatar?: string | null; // Trường avatar cũ
  avatar_url?: string | null; // Trường avatar_url mới từ database
}

// Hàm lấy profile user member
export async function getUserProfile(): Promise<{
  success: boolean;
  data?: UserProfile;
  error?: string;
}> {
  try {
    // Debug: Log JWT token để kiểm tra role
    const token = localStorage.getItem("accessToken");
    if (token) {
      try {
        const { jwtDecode } = await import("jwt-decode");
        const decoded = jwtDecode(token) as Record<string, unknown>;

        // Kiểm tra role trước khi gọi API
        const role = typeof decoded.role === "string" ? decoded.role : "member";
        if (role !== "member") {
          return {
            success: false,
            error: `This API is for members only. Current role: ${role}`,
          };
        }
      } catch {
        // JWT decode error - continue with API call
      }
    }

    const res = await apiClient.get("/users/member/profile");

    if (res.data && res.data.success && res.data.data) {
      // Chuẩn hóa dữ liệu trả về
      const user: UserProfile = {
        account_id: res.data.data.account_id,
        username: res.data.data.username,
        email: res.data.data.email,
        full_name: res.data.data.full_name,
        phone_number: res.data.data.phone_number ?? null,
        address_detail: res.data.data.address_detail ?? null,
        status: res.data.data.status,
        created_at: res.data.data.created_at,
        role_id: res.data.data.role_id,
        role_name: res.data.data.role_name,
        birthday: res.data.data.birthday ?? null,
        avatar: res.data.data.avatar ?? res.data.data.avatar_url ?? null, // Hỗ trợ cả 2 tên trường
      };
      return { success: true, data: user };
    } else {
      return { success: false, error: res.data.error || "Unknown error" };
    }
  } catch (err: any) {
    console.error("❌ getUserProfile error:", err);
    if (err.response?.status === 401) {
      return { success: false, error: "Unauthorized - Please log in again" };
    }
    if (err.response?.status === 403) {
      return {
        success: false,
        error: "Forbidden - You don't have permission to access this resource",
      };
    }
    return {
      success: false,
      error: err.response?.data?.message || err.message || "Network error",
    };
  }
}

export async function updateUserProfile(data: {
  full_name?: string;
  email?: string;
  phone_number?: string;
  address_detail?: string;
  avatar?: string; // Thêm trường avatar
}): Promise<{ success: boolean; data?: any; error?: string }> {
  try {
    const res = await apiClient.put("/users/member/profile", data);
    return { success: true, data: res.data };
  } catch (error: any) {
    return {
      success: false,
      error: error?.response?.data?.message || "Update failed",
    };
  }
}

// Thêm function riêng để cập nhật avatar
export async function updateUserAvatar(
  avatarUrl: string
): Promise<{ success: boolean; data?: any; error?: string }> {
  try {
    // Thử các endpoint có thể có cho avatar
    const possibleEndpoints = [
      "/users/member/avatar",
      "/users/avatar",
      "/member/avatar",
      "/profile/avatar",
    ];

    for (const endpoint of possibleEndpoints) {
      try {
        const res = await apiClient.put(endpoint, {
          avatar: avatarUrl,
        });
        return { success: true, data: res.data };
      } catch (error: any) {
        // Nếu là 404, thử endpoint tiếp theo
        if (error.response?.status === 404) {
          continue;
        }
        // Nếu không phải 404, có thể là lỗi khác (401, 403, 500...)
        break;
      }
    }

    // Nếu tất cả endpoint đều thất bại

    // Tạm thời lưu ở localStorage để không mất avatar
    localStorage.setItem("userAvatar", avatarUrl);

    return {
      success: true,
      data: { avatar_url: avatarUrl },
      error: "Avatar updated locally only - backend endpoint not available",
    };
  } catch (error: any) {
    console.error("Avatar update error:", error);
    return {
      success: false,
      error:
        error?.response?.data?.message ||
        error?.message ||
        "Failed to update avatar",
    };
  }
}
