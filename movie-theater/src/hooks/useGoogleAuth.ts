/* eslint-disable react-hooks/exhaustive-deps */
import { useAppDispatch } from "@/app/hooks/useRedux";
import { googleAuthService } from "@/services/auth/googleAuthService";
import { useCallback, useState } from "react";
import { toast } from "react-toastify";

declare global {
  interface Window {
    google: {
      accounts: {
        id: {
          initialize: (config: {
            client_id: string;
            callback: (response: GoogleCredentialResponse) => void;
          }) => void;
          prompt: () => void;
        };
      };
    };
  }
}

interface GoogleCredentialResponse {
  credential: string;
}

export const useGoogleAuth = () => {
  const [loading, setLoading] = useState(false);
  const dispatch = useAppDispatch();

  const initializeGoogleAuth = useCallback(() => {
    // Kiểm tra xem Google API đã được load chưa
    let retryCount = 0;
    const maxRetries = 20; // Tối đa 20 lần retry (1 giây)

    const checkGoogleAPI = () => {
      if (!window.google) {
        retryCount++;
        if (retryCount >= maxRetries) {
          return;
        }
        setTimeout(checkGoogleAPI, 50);
        return;
      }

      // Khởi tạo Google Sign-In
      try {
        window.google.accounts.id.initialize({
          client_id: import.meta.env.VITE_GOOGLE_CLIENT_ID,
          callback: handleGoogleSignIn,
        });
      } catch {
        // Initialization error - silent fail
      }
    };

    checkGoogleAPI();
  }, []);

  const handleGoogleSignIn = useCallback(
    async (response: GoogleCredentialResponse) => {
      if (response.credential) {
        setLoading(true);
        try {
          // Gọi API backend với idToken
          const result = await googleAuthService.loginWithGoogle(
            response.credential
          );

          if (result.success && result.data) {
            // Lưu tokens
            googleAuthService.saveTokens(
              result.data.accessToken,
              result.data.refreshToken
            );

            // Cập nhật Redux state trực tiếp với thông tin user từ Google
            const { jwtDecode } = await import("jwt-decode");
            const decoded = jwtDecode(result.data.accessToken) as Record<
              string,
              unknown
            >;
            const role =
              typeof decoded.role === "string" ? decoded.role : "member";

            // Dispatch action để cập nhật auth state
            dispatch({
              type: "auth/login/fulfilled",
              payload: {
                user: result.data.user,
                accessToken: result.data.accessToken,
                refreshToken: result.data.refreshToken,
                role,
              },
            });

            toast.success("Đăng nhập Google thành công!", { autoClose: 2000 });
            return true;
          } else {
            throw new Error(result.error || "Google authentication failed");
          }
        } catch (error: unknown) {
          const errorMessage =
            error instanceof Error
              ? error.message
              : "Đăng nhập Google thất bại";
          toast.error(errorMessage, { autoClose: 3000 });
          return false;
        } finally {
          setLoading(false);
        }
      }
    },
    [dispatch]
  );

  const signInWithGoogle = useCallback(() => {
    let retryCount = 0;
    const maxRetries = 10; // Tối đa 10 lần retry

    const checkAndSignIn = () => {
      if (!window.google) {
        retryCount++;
        if (retryCount >= maxRetries) {
          toast.error("Google API chưa được tải", { autoClose: 3000 });
          return;
        }
        setTimeout(checkAndSignIn, 100);
        return;
      }

      try {
        // Hiển thị Google Sign-In popup
        window.google.accounts.id.prompt();
      } catch {
        toast.error("Không thể mở Google đăng nhập", { autoClose: 3000 });
      }
    };

    checkAndSignIn();
  }, []);

  return {
    loading,
    initializeGoogleAuth,
    signInWithGoogle,
  };
};
