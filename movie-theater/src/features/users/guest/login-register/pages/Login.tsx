import { useAppDispatch, useAuth } from "@/app/hooks/useRedux";
import { clearError, login } from "@/app/store/slices/authSlice";
import { GoogleLoginButton } from "@/components/ui/google-login-button";
import { useAvatar } from "@/contexts/AvatarContext";
import { useGoogleAuth } from "@/hooks/useGoogleAuth";
import { Eye, EyeOff } from "lucide-react";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { FiLock, FiUser } from "react-icons/fi";
import { ImSpinner2 } from "react-icons/im";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

const Login = () => {
  const [showPassword, setShowPassword] = useState(false);
  const [justLoggedIn, setJustLoggedIn] = useState(false); // Thêm state này
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const location = useLocation();
  const { loading, error, user } = useAuth();
  const { refreshAvatarFromAPI } = useAvatar();

  // react-hook-form setup
  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<{ username_login: string; password_login: string }>();

  useEffect(() => {
    // Reset form khi vào trang login để tránh giữ lại giá trị cũ
    reset({ username_login: "", password_login: "" });
    const savedMode = localStorage.getItem("darkMode");
    if (savedMode === "true") {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
    window.scrollTo(0, 0);
    // Chỉ hiển thị toast khi có lỗi login
    if (error) {
      toast.error(error, { autoClose: 2000 });
      dispatch(clearError());
    }
    // XÓA toast.success ở đây, chỉ toast trong onSubmit
    if (user && user.role_name && !error && justLoggedIn) {
      localStorage.setItem("isLoggedIn", "true");
      const roleName = user.role_name.toLowerCase();
      let redirectTo = "/";

      // Check if there's a saved redirect URL from booking flow
      const savedRedirectUrl = localStorage.getItem("redirectAfterLogin");
      if (savedRedirectUrl) {
        redirectTo = savedRedirectUrl;
        localStorage.removeItem("redirectAfterLogin"); // Clear the saved URL
      } else {
        // Fallback to existing logic
        const params = new URLSearchParams(location.search);
        const redirect = params.get("redirect");
        if (redirect) {
          redirectTo = redirect;
        } else if (roleName === "admin") redirectTo = "/app/admin";
        else if (roleName === "employee") redirectTo = "/app/employee";
        else if (roleName === "member") redirectTo = "/";
      }

      setJustLoggedIn(false); // Reset lại để không toast lặp
      setTimeout(() => {
        navigate(redirectTo, { replace: true });
      }, 1200);
    }
  }, [error, user, dispatch, navigate, reset, location.search, justLoggedIn]);

  const onSubmit = async (data: {
    username_login: string;
    password_login: string;
  }) => {
    setJustLoggedIn(true); // Đánh dấu vừa login
    try {
      const resultAction = await dispatch(
        login({ username: data.username_login, password: data.password_login })
      );
      // Chỉ toast thành công nếu login thành công thực sự
      if (login.fulfilled.match(resultAction)) {
        toast.success("Login successful!", { autoClose: 1200 });

        // Refresh avatar from API after successful login
        try {
          await refreshAvatarFromAPI();
          console.log("🔄 Avatar refreshed from API after login");
        } catch (error) {
          console.log("⚠️ Could not refresh avatar after login:", error);
        }
      }
    } catch (error: any) {
      // Hiển thị message lỗi chính xác từ backend
      const errorMessage = error?.message || error?.response?.data?.message || "Login failed. Please try again.";
      toast.error(errorMessage);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 dark:bg-neutral-900 flex flex-col relative">
      <main className="flex-grow flex items-start justify-center px-3 sm:px-4 pt-8 sm:pt-12 md:pt-16 pb-6 sm:pb-10">
        <div className="bg-white dark:bg-neutral-800 rounded-2xl sm:rounded-3xl shadow-2xl w-full max-w-sm sm:max-w-md md:max-w-lg p-6 sm:p-8 md:p-10 border border-gray-100 dark:border-neutral-700 transition-all duration-300">
          <div className="flex justify-between items-center mb-6 sm:mb-8">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-black dark:text-white uppercase tracking-wide">
              LOGIN
            </h1>
            <Link
              to="/register"
              className="text-gray-500 uppercase hover:underline font-semibold tracking-wide text-sm sm:text-base"
            >
              REGISTER
            </Link>
          </div>

          <form
            className="space-y-5 sm:space-y-6 md:space-y-7"
            onSubmit={handleSubmit(onSubmit)}
            autoComplete="off"
          >
            <div>
              <label className="block text-black dark:text-white font-semibold mb-2 text-sm sm:text-base">
                Username <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
                  <FiUser size={18} className="sm:hidden" />
                  <FiUser size={20} className="hidden sm:block" />
                </span>
                <input
                  type="text"
                  autoComplete="new-username"
                  {...register("username_login", {
                    required: "Username is required",
                  })}
                  className={`w-full pl-10 pr-3 py-2.5 sm:py-3 border rounded-lg bg-white dark:bg-neutral-700 dark:text-white focus:outline-none focus:ring-2 focus:ring-orange-400 transition-all duration-200 text-sm sm:text-base ${
                    errors.username_login ? "border-red-400" : "border-gray-300"
                  }`}
                  placeholder="Enter username"
                  disabled={loading}
                />
              </div>
              {errors.username_login && (
                <div className="flex items-center gap-1 mt-1 text-red-500 text-xs sm:text-sm animate-fade-in">
                  <svg width="14" height="14" className="sm:w-4 sm:h-4" fill="none" viewBox="0 0 24 24">
                    <path
                      stroke="currentColor"
                      strokeWidth="2"
                      d="M12 8v4m0 4h.01M21 12c0 4.97-4.03 9-9 9s-9-4.03-9-9 4.03-9 9-9 9 4.03 9 9Z"
                    />
                  </svg>
                  {errors.username_login.message}
                </div>
              )}
            </div>

            <div>
              <label className="block text-black dark:text-white font-semibold mb-2 text-sm sm:text-base">
                Password <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
                  <FiLock size={18} className="sm:hidden" />
                  <FiLock size={20} className="hidden sm:block" />
                </span>
                <input
                  type={showPassword ? "text" : "password"}
                  autoComplete="new-password"
                  {...register("password_login", {
                    required: "Password is required",
                  })}
                  className={`w-full pl-10 pr-10 py-2.5 sm:py-3 border rounded-lg bg-white dark:bg-neutral-700 dark:text-white focus:outline-none focus:ring-2 focus:ring-orange-400 transition-all duration-200 text-sm sm:text-base ${
                    errors.password_login ? "border-red-400" : "border-gray-300"
                  }`}
                  placeholder="Enter password"
                  disabled={loading}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 dark:text-gray-300"
                  tabIndex={-1}
                >
                  {showPassword ? <Eye size={18} className="sm:hidden" /> : <EyeOff size={18} className="sm:hidden" />}
                  {showPassword ? <Eye size={20} className="hidden sm:block" /> : <EyeOff size={20} className="hidden sm:block" />}
                </button>
              </div>
              {errors.password_login && (
                <div className="flex items-center gap-1 mt-1 text-red-500 text-xs sm:text-sm animate-fade-in">
                  <svg width="14" height="14" className="sm:w-4 sm:h-4" fill="none" viewBox="0 0 24 24">
                    <path
                      stroke="currentColor"
                      strokeWidth="2"
                      d="M12 8v4m0 4h.01M21 12c0 4.97-4.03 9-9 9s-9-4.03-9-9 4.03-9 9-9 9 4.03 9 9Z"
                    />
                  </svg>
                  {errors.password_login.message}
                </div>
              )}
            </div>

            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 sm:gap-0 text-sm">
              
              <Link
                to="/forgot-password"
                className="text-sm text-orange-500 hover:underline"
              >
                Forgot password?
              </Link>
            </div>

            <button
              type="submit"
              className="w-full bg-gradient-to-r from-orange-400 to-orange-500 text-white font-bold py-2.5 sm:py-3 px-4 rounded-lg uppercase tracking-wider shadow-md hover:from-orange-500 hover:to-orange-600 transition-all duration-200 flex items-center justify-center gap-2 text-base sm:text-lg disabled:opacity-70"
              disabled={loading}
            >
              {loading && <ImSpinner2 className="animate-spin" size={20} />}
              LOGIN
            </button>
          </form>
        </div>
      </main>
    </div>
  );
};

export default Login;
