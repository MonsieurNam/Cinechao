// src/features/auth/authSlice.ts
import { createSlice } from '@reduxjs/toolkit';

interface AuthState {
  isAuthenticated: boolean;
  userRole: 'guest' | 'member' | 'employee' | 'admin' | null;
  // Thêm thông tin user nếu cần
}

const initialState: AuthState = {
  isAuthenticated: false,
  userRole: null,
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    // Mock login action - replace with async logic later
    loginSuccess: (state, action) => {
      state.isAuthenticated = true;
      state.userRole = action.payload.role; // { role: 'employee' }
      // Lưu thông tin user khác từ payload nếu có
    },
    // Mock logout action
    logout: (state) => {
      state.isAuthenticated = false;
      state.userRole = null;
      // Xóa thông tin user
    },
    // Thêm các reducers khác như login failure, loading...
  },
});

export const { loginSuccess, logout } = authSlice.actions;
export default authSlice.reducer;