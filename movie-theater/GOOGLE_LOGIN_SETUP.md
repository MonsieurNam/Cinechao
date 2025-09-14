# 🔐 Google Login Setup Guide

## 📋 Tổng quan

Hệ thống đã được tích hợp Google OAuth để đăng nhập. Người dùng có thể đăng nhập bằng Google account mà không cần tạo tài khoản riêng.

## 🚀 Cách test Google Login

### 1. Khởi động development server

```bash
npm run dev
```

### 2. Truy cập trang Login

- Mở browser và truy cập: `http://localhost:5173/login`
- Hoặc `http://localhost:3000/login` (tùy theo port được cấu hình)

### 3. Test Google Login

- Trên trang Login, bạn sẽ thấy button "Đăng nhập với Google" bên dưới form đăng nhập thông thường
- Click vào button này
- Chọn Google account và cho phép quyền truy cập
- Hệ thống sẽ tự động:
  - Xác thực với Google
  - Gọi API backend để tạo/lấy thông tin user
  - Lưu tokens vào localStorage
  - Cập nhật Redux state
  - Chuyển hướng về trang chủ

## 🔧 Cấu hình Google OAuth

### 1. Google Cloud Console Setup

1. Truy cập: https://console.cloud.google.com/
2. Tạo project mới hoặc chọn project có sẵn
3. Bật Google+ API hoặc Google Identity Services
4. Tạo OAuth 2.0 Client ID:
   - Type: Web application
   - Authorized JavaScript origins:
     ```
     http://localhost:5173
     http://localhost:3000
     http://localhost:4173
     ```
   - Authorized redirect URIs:
     ```
     http://localhost:5173
     http://localhost:3000
     http://localhost:4173
     ```

### 2. Cấu hình Environment Variables

Tạo file `.env` trong thư mục `movie-theater`:

```env
VITE_GOOGLE_CLIENT_ID=your_google_client_id_here
VITE_API_BASE_URL=http://localhost:8080/api
VITE_APP_NAME=CineChao
```

## 📁 Files đã được tạo/cập nhật

### Frontend Files:

- `src/services/auth/googleAuthService.ts` - Service xử lý Google authentication
- `src/components/ui/google-login-button.tsx` - Component Google Login button
- `src/hooks/useGoogleAuth.ts` - Custom hook cho Google auth
- `src/components/GoogleAuthProvider.tsx` - Provider để load Google SDK
- `src/features/users/guest/login-register/pages/Login.tsx` - Cập nhật trang Login
- `src/App.tsx` - Wrap GoogleAuthProvider
- `src/app/store/slices/authSlice.ts` - Thêm xử lý Google login

### Backend Files (đã có sẵn):

- `back-end/src/services/auth-service.js` - Service xử lý Google login
- `back-end/src/controllers/auth-controller.js` - Controller cho Google login
- `back-end/src/routes/auth-routes.js` - Route `/api/auth/google`

## 🔍 Debug và Troubleshooting

### 1. Kiểm tra Console

Mở Developer Tools (F12) và kiểm tra:

- Console logs với prefix `🔍` để theo dõi quá trình
- Network tab để xem API calls
- Application tab để kiểm tra localStorage

### 2. Common Issues

- **"Google API chưa được tải"**: Kiểm tra internet connection và Google Client ID
- **"Google authentication failed"**: Kiểm tra backend API và Google Client ID
- **"Failed to update Redux state"**: Kiểm tra Redux store configuration

### 3. Environment Variables

Đảm bảo file `.env` có đúng format:

```env
VITE_GOOGLE_CLIENT_ID=123456789-abcdefghijklmnop.apps.googleusercontent.com
```

## 🎯 Features đã implement

### ✅ Đã hoàn thành:

- [x] Google OAuth SDK integration
- [x] Google Login button với styling đẹp
- [x] Backend API integration
- [x] Automatic user creation nếu chưa tồn tại
- [x] Token management (accessToken, refreshToken)
- [x] Redux state management
- [x] Error handling và user feedback
- [x] Dark mode support
- [x] Responsive design

### 🔄 Workflow:

1. User click "Đăng nhập với Google"
2. Google OAuth popup hiển thị
3. User chọn account và authorize
4. Frontend nhận Google ID token
5. Frontend gọi API `/api/auth/google` với token
6. Backend xác thực token với Google
7. Backend tạo/lấy user từ database
8. Backend trả về JWT tokens
9. Frontend lưu tokens và cập nhật Redux state
10. User được chuyển hướng về trang chủ

## 🎨 UI/UX Features

- Button Google với icon chính thức
- Loading state với spinner
- Error handling với toast notifications
- Dark mode support
- Responsive design
- Smooth animations và transitions
