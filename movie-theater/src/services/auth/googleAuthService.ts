import { apiClient } from "../api";

export interface GoogleLoginResponse {
  success: boolean;
  data?: {
    user: Record<string, unknown>;
    accessToken: string;
    refreshToken: string;
  };
  error?: string;
}

export const googleAuthService = {
  // Gọi API backend để xác thực Google token
  loginWithGoogle: async (idToken: string): Promise<GoogleLoginResponse> => {
    try {
      const response = await apiClient.post("/auth/google", { idToken });
      return response.data;
    } catch (error: unknown) {
      console.error("Google login error:", error);
      const errorMessage =
        error instanceof Error ? error.message : "Google login failed";
      return {
        success: false,
        error: errorMessage,
      };
    }
  },

  // Lưu tokens vào localStorage
  saveTokens: (accessToken: string, refreshToken: string) => {
    localStorage.setItem("accessToken", accessToken);
    localStorage.setItem("refreshToken", refreshToken);
  },

  // Xóa tokens khỏi localStorage
  clearTokens: () => {
    localStorage.removeItem("accessToken");
    localStorage.removeItem("refreshToken");
  },
};
