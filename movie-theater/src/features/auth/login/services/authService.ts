import { authService as baseAuthService } from "@/services/auth";
import { getUserProfile } from "@/services/user/infouser";

export interface LoginResult {
  success: boolean;
  user?: unknown;
  error?: string;
  role?: string;
}

export class AuthService {
  /**
   * Login với validation và error handling tốt hơn
   */
  static async login(username: string, password: string): Promise<LoginResult> {
    try {
      console.log("🔍 AuthService.login - Starting login...");

      const response = await baseAuthService.login({ username, password });

      if (response.success) {
        console.log("🔍 AuthService.login - Login API successful");

        // Lưu tokens
        localStorage.setItem("accessToken", response.data.accessToken);
        localStorage.setItem("refreshToken", response.data.refreshToken);

        // Decode JWT để lấy role
        const { jwtDecode } = await import("jwt-decode");
        const decoded = jwtDecode(response.data.accessToken) as Record<
          string,
          unknown
        >;
        const role = typeof decoded.role === "string" ? decoded.role : "member";

        console.log("🔍 AuthService.login - User role:", role);

        // Thử lấy profile để validate
        let profileData = null;
        try {
          if (role === "member") {
            const profileResult = await getUserProfile();
            if (profileResult.success) {
              profileData = profileResult.data;
              console.log("🔍 AuthService.login - Profile loaded successfully");
            } else {
              console.warn(
                "⚠️ AuthService.login - Profile load failed:",
                profileResult.error
              );
            }
          } else {
            // Cho admin/employee, không gọi getUserProfile
            console.log(
              "🔍 AuthService.login - Skipping profile load for admin/employee"
            );
            profileData = response.data.user;
          }
        } catch (profileError) {
          console.warn(
            "⚠️ AuthService.login - Profile validation failed:",
            profileError
          );
          // Không fail login nếu profile validation thất bại
        }

        return {
          success: true,
          user: profileData || response.data.user,
          role,
        };
      } else {
        console.error(
          "❌ AuthService.login - Login API failed:",
          response.error
        );
        return {
          success: false,
          error: response.error || "Login failed",
        };
      }
    } catch (error) {
      console.error("❌ AuthService.login - Login error:", error);
      return {
        success: false,
        error: error instanceof Error ? error.message : "Network error",
      };
    }
  }

  /**
   * Logout với cleanup
   */
  static async logout(): Promise<boolean> {
    try {
      console.log("🔍 AuthService.logout - Starting logout...");

      // Gọi logout API
      await baseAuthService.logout();

      // Cleanup local storage
      localStorage.removeItem("accessToken");
      localStorage.removeItem("refreshToken");
      localStorage.removeItem("userAvatar");
      localStorage.removeItem("isLoggedIn");

      console.log("🔍 AuthService.logout - Logout successful");
      return true;
    } catch (error) {
      console.error("❌ AuthService.logout - Logout error:", error);

      // Vẫn cleanup local storage ngay cả khi API fail
      localStorage.removeItem("accessToken");
      localStorage.removeItem("refreshToken");
      localStorage.removeItem("userAvatar");
      localStorage.removeItem("isLoggedIn");

      return false;
    }
  }

  /**
   * Kiểm tra trạng thái authentication
   */
  static isAuthenticated(): boolean {
    const token = localStorage.getItem("accessToken");
    return !!token;
  }

  /**
   * Lấy role hiện tại từ token
   */
  static async getCurrentRole(): Promise<string | null> {
    try {
      const token = localStorage.getItem("accessToken");
      if (!token) return null;

      const { jwtDecode } = await import("jwt-decode");
      const decoded = jwtDecode(token) as Record<string, unknown>;
      return typeof decoded.role === "string" ? decoded.role : null;
    } catch (error) {
      console.error("❌ AuthService.getCurrentRole - Error:", error);
      return null;
    }
  }

  /**
   * Validate token có hợp lệ không
   */
  static async isTokenValid(): Promise<boolean> {
    try {
      const token = localStorage.getItem("accessToken");
      if (!token) return false;

      const { jwtDecode } = await import("jwt-decode");
      const decoded = jwtDecode(token) as Record<string, unknown>;

      // Kiểm tra expiration
      if (decoded.exp && typeof decoded.exp === "number") {
        const now = Math.floor(Date.now() / 1000);
        if (now >= decoded.exp) {
          console.warn("⚠️ AuthService.isTokenValid - Token expired");
          return false;
        }
      }

      return true;
    } catch (error) {
      console.error("❌ AuthService.isTokenValid - Error:", error);
      return false;
    }
  }
}
