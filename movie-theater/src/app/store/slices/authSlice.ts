// src/app/store/slices/authSlice.ts
/* eslint-disable @typescript-eslint/no-explicit-any */
import {
  authService,
  type LoginRequest,
  type RegisterRequest,
} from "@/services/auth";
import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { jwtDecode } from "jwt-decode";

// Async thunks
export const login = createAsyncThunk(
  "auth/login",
  async (credentials: LoginRequest, { dispatch, rejectWithValue }) => {
    try {
      const response = await authService.login(credentials);
      if (response.success) {
        localStorage.setItem("accessToken", response.data.accessToken);
        localStorage.setItem("refreshToken", response.data.refreshToken);

        // Lấy role từ accessToken
        const { jwtDecode } = await import("jwt-decode");
        const decoded = jwtDecode(response.data.accessToken) as Record<
          string,
          unknown
        >;

        const role = typeof decoded.role === "string" ? decoded.role : "member";

        // Chỉ gọi getCurrentUser nếu cần thiết
        try {
          if (role === "member") {
            await dispatch(getCurrentUser());
          } else if (role === "admin" || role === "employee") {
            // Không gọi getCurrentUser cho admin/employee
          }
        } catch {
          // Không fail login nếu get profile thất bại
        }

        return response.data;
      } else {
        return rejectWithValue(response.error || "Login failed");
      }
    } catch (error: any) {
      console.error("❌ Login error:", error);
      return rejectWithValue(error.message || "Network error");
    }
  }
);

export const register = createAsyncThunk(
  "auth/register",
  async (userData: RegisterRequest, { rejectWithValue }) => {
    try {
      const response = await authService.register(userData);
      if (response.success) {
        localStorage.setItem("accessToken", response.data.accessToken);
        localStorage.setItem("refreshToken", response.data.refreshToken);
        return response.data;
      } else {
        return rejectWithValue(response.error || "Registration failed");
      }
    } catch (error: any) {
      return rejectWithValue(error.message || "Network error");
    }
  }
);

export const logout = createAsyncThunk(
  "auth/logout",
  async (_, { rejectWithValue }) => {
    try {
      await authService.logout();
      localStorage.removeItem("accessToken");
      localStorage.removeItem("refreshToken");
      return null;
    } catch (error: any) {
      // Vẫn logout local ngay cả khi API fail
      localStorage.removeItem("accessToken");
      localStorage.removeItem("refreshToken");
      return rejectWithValue(error.message || "Logout failed");
    }
  }
);

export const getCurrentUser = createAsyncThunk(
  "auth/getCurrentUser",
  async (_, { rejectWithValue }) => {
    try {
      const response = await authService.getCurrentUser();
      if (response.success) {
        return response.data;
      } else {
        return rejectWithValue(response.error || "Failed to get user info");
      }
    } catch (error: any) {
      return rejectWithValue(error.message || "Network error");
    }
  }
);

export const getCurrentUserEmployeeOrAdmin = createAsyncThunk(
  "auth/getCurrentUserEmployeeOrAdmin",
  async (_, { rejectWithValue }) => {
    try {
      const response = await authService.getCurrentUserEmployeeOrAdmin();
      if (response.success) {
        return response.data;
      } else {
        return rejectWithValue(response.error || "Failed to get user info");
      }
    } catch (error: any) {
      return rejectWithValue(error.message || "Network error");
    }
  }
);

// Initial state
interface UserProfile {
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
}

interface AuthState {
  user: UserProfile | null;
  isAuthenticated: boolean;
  loading: boolean;
  error: string | null;
}

// Helper: decode user info from accessToken
function getUserFromToken(): UserProfile | null {
  const token = localStorage.getItem("accessToken");
  if (!token) return null;
  try {
    const decoded: any = jwtDecode(token);
    return {
      account_id: decoded.id || decoded.account_id,
      username: decoded.username,
      email: decoded.email || "",
      full_name: decoded.full_name || "",
      phone_number: decoded.phone_number || null,
      address_detail: decoded.address_detail || null,
      status: decoded.status || 1,
      created_at: decoded.created_at || "",
      role_id: decoded.role_id || 3, // Default to member
      role_name: decoded.role || "member", // JWT có field 'role'
    };
  } catch {
    return null;
  }
}

// Helper: normalize user data from different API responses
function normalizeUserData(userData: any): UserProfile {
  // Xử lý response từ login API
  if (userData.role && typeof userData.role === "object") {
    return {
      account_id: userData.account_id,
      username: userData.username,
      email: userData.email,
      full_name: userData.full_name,
      phone_number: userData.phone_number,
      address_detail: userData.address_detail,
      status: userData.status,
      created_at: userData.created_at,
      role_id: userData.role.role_id,
      role_name: userData.role.role_name,
    };
  }

  // Xử lý response từ profile API hoặc format khác
  return {
    account_id: userData.account_id,
    username: userData.username,
    email: userData.email,
    full_name: userData.full_name,
    phone_number: userData.phone_number,
    address_detail: userData.address_detail,
    status: userData.status,
    created_at: userData.created_at,
    role_id: userData.role_id,
    role_name: userData.role_name,
  };
}

const initialState: AuthState = {
  user: getUserFromToken(),
  isAuthenticated: !!localStorage.getItem("accessToken"),
  loading: false,
  error: null,
};

// Slice
const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    setLoading: (state, action) => {
      state.loading = action.payload;
    },
  },
  extraReducers: (builder) => {
    // Login
    builder
      .addCase(login.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(login.fulfilled, (state, action) => {
        state.loading = false;
        state.isAuthenticated = true;
        const userData = action.payload?.user || action.payload?.data?.user;
        state.user = userData ? normalizeUserData(userData) : null;
        state.error = null;
      })
      .addCase(login.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // Register
    builder
      .addCase(register.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(register.fulfilled, (state, action) => {
        state.loading = false;
        state.isAuthenticated = true;
        const userData = action.payload?.user || action.payload?.data?.user;
        state.user = userData ? normalizeUserData(userData) : null;
        state.error = null;
      })
      .addCase(register.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // Logout
    builder
      .addCase(logout.pending, (state) => {
        state.loading = true;
      })
      .addCase(logout.fulfilled, (state) => {
        state.loading = false;
        state.isAuthenticated = false;
        state.user = null;
        state.error = null;
      })
      .addCase(logout.rejected, (state, action) => {
        state.loading = false;
        state.isAuthenticated = false;
        state.user = null;
        state.error = action.payload as string;
      });

    // Get current user (member)
    builder
      .addCase(getCurrentUser.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getCurrentUser.fulfilled, (state, action) => {
        state.loading = false;
        state.isAuthenticated = true;
        state.user = action.payload ? normalizeUserData(action.payload) : null;
        state.error = null;
      })
      .addCase(getCurrentUser.rejected, (state, action) => {
        state.loading = false;
        state.isAuthenticated = !!localStorage.getItem("accessToken");
        if (state.isAuthenticated) {
          state.user = getUserFromToken();
        } else {
          state.user = null;
        }
        state.error = action.payload as string;
      });

    // Get current user (admin/employee)
    builder
      .addCase(getCurrentUserEmployeeOrAdmin.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getCurrentUserEmployeeOrAdmin.fulfilled, (state, action) => {
        state.loading = false;
        state.isAuthenticated = true;
        state.user = action.payload ? normalizeUserData(action.payload) : null; // <-- LƯU VÀO state.user
        state.error = null;
      })
      .addCase(getCurrentUserEmployeeOrAdmin.rejected, (state, action) => {
        state.loading = false;
        state.isAuthenticated = !!localStorage.getItem("accessToken");
        if (state.isAuthenticated) {
          state.user = getUserFromToken();
        } else {
          state.user = null;
        }
        state.error = action.payload as string;
      });

    // Google Login - Handle direct dispatch from useGoogleAuth
    builder.addMatcher(
      (action) => action.type === "auth/login/fulfilled",
      (state, action: any) => {
        state.loading = false;
        state.isAuthenticated = true;
        const userData = action.payload?.user;
        state.user = userData ? normalizeUserData(userData) : null;
        state.error = null;
      }
    );
  },
});

export const { clearError, setLoading } = authSlice.actions;
export default authSlice.reducer;
