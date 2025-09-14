/* eslint-disable @typescript-eslint/no-explicit-any */
import axios, {
  type AxiosInstance,
  type InternalAxiosRequestConfig,
} from "axios";

// Cấu hình môi trường
const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:8080/api";

// Tạo instance axios với cấu hình mặc định
const apiClient: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    "Content-Type": "application/json",
  },
});

// Interceptor cho request
apiClient.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    // Thêm token vào header nếu có
    const token = localStorage.getItem("accessToken");
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error: unknown) => {
    return Promise.reject(error);
  }
);

// Interceptor để không log lỗi 400/409 ra console
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status < 500) {
      // Không log lỗi 400/409 ra console
      return Promise.reject(error);
    }
    // Lỗi hệ thống vẫn log
    console.error("[API ERROR]", error);
    return Promise.reject(error);
  }
);

// Types cho API response
export interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data: T;
  error?: any;
  errorType?: string;
}

export interface PaginatedResponse<T> extends ApiResponse<T[]> {
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

// Helper function để tạo async thunk
export const createAsyncThunkWithErrorHandling = <T>(
  _typePrefix: string,
  apiCall: (...args: unknown[]) => Promise<ApiResponse<T>>
) => {
  return async (
    payload: unknown,
    { rejectWithValue }: { rejectWithValue: (value: unknown) => unknown }
  ) => {
    try {
      const response = await apiCall(payload);
      if (response.success) {
        return response.data;
      } else {
        return rejectWithValue(response.error || "Something went wrong");
      }
    } catch (error: unknown) {
      if (axios.isAxiosError(error)) {
        return rejectWithValue(
          error.response?.data?.error || error.message || "Network error"
        );
      }
      return rejectWithValue("Network error");
    }
  };
};

// Export instance và types
export { apiClient };
export default apiClient;
