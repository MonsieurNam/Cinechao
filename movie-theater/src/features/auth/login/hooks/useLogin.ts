import { useAppDispatch } from "@/app/hooks/useRedux";
import { login, logout } from "@/app/store/slices/authSlice";
import { getUserProfile } from "@/services/user/infouser";
import { useCallback, useState } from "react";

interface LoginCredentials {
  username: string;
  password: string;
}

interface UseLoginReturn {
  login: (credentials: LoginCredentials) => Promise<boolean>;
  logout: () => Promise<void>;
  loading: boolean;
  error: string | null;
  clearError: () => void;
}

export const useLogin = (): UseLoginReturn => {
  const dispatch = useAppDispatch();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleLogin = useCallback(
    async (credentials: LoginCredentials): Promise<boolean> => {
      setLoading(true);
      setError(null);

      try {
        console.log("🔍 useLogin - Starting login process...");

        const result = await dispatch(login(credentials));

        if (login.fulfilled.match(result)) {
          console.log("🔍 useLogin - Login successful, checking profile...");

          // Thử lấy profile để đảm bảo API hoạt động
          try {
            const token = localStorage.getItem("accessToken");
            if (token) {
              const { jwtDecode } = await import("jwt-decode");
              const decoded = jwtDecode(token) as Record<string, unknown>;
              const role =
                typeof decoded.role === "string" ? decoded.role : "member";

              console.log("🔍 useLogin - User role:", role);

              if (role === "member") {
                const profileResult = await getUserProfile();
                console.log(
                  "🔍 useLogin - Profile result:",
                  profileResult.success
                );
              } else {
                console.log(
                  "🔍 useLogin - Skipping profile check for admin/employee"
                );
              }
            }
          } catch (profileError) {
            console.warn("⚠️ useLogin - Profile check failed:", profileError);
            // Không fail login nếu profile check thất bại
          }

          return true;
        } else {
          const errorMessage = (result.payload as string) || "Login failed";
          setError(errorMessage);
          console.error("❌ useLogin - Login failed:", errorMessage);
          return false;
        }
      } catch (err) {
        const errorMessage =
          err instanceof Error ? err.message : "Network error";
        setError(errorMessage);
        console.error("❌ useLogin - Login error:", err);
        return false;
      } finally {
        setLoading(false);
      }
    },
    [dispatch]
  );

  const handleLogout = useCallback(async (): Promise<void> => {
    setLoading(true);
    setError(null);

    try {
      await dispatch(logout());
      console.log("🔍 useLogin - Logout successful");
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "Logout failed";
      setError(errorMessage);
      console.error("❌ useLogin - Logout error:", err);
    } finally {
      setLoading(false);
    }
  }, [dispatch]);

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  return {
    login: handleLogin,
    logout: handleLogout,
    loading,
    error,
    clearError,
  };
};
