# Authentication API Tests

Bộ test tự động cho các API xác thực (Authentication) của hệ thống rạp chiếu phim.

## 📋 Tổng quan

File `auth.test.js` chứa 11 bài test tự động kiểm tra toàn bộ flow xác thực từ đăng ký đến đăng xuất.

## 🚀 Cách chạy test

```bash
# Chạy tất cả test authentication
npm run test:auth

# Hoặc chạy trực tiếp với Jest
npx jest src/tests/auth/auth.test.js
```

## ⚠️ Yêu cầu trước khi chạy

1. **Server backend phải đang chạy** trên port được cấu hình trong `.env`
2. **Database phải được kết nối** và sẵn sàng
3. **Cài đặt dependencies:**
   ```bash
   npm install
   ```

## 📝 Danh sách các bài test

### 1. Đăng ký (Registration)

- ✅ **Đăng ký thành công** - Kiểm tra tạo user mới
- ✅ **Trùng username** - Kiểm tra không cho phép đăng ký trùng

### 2. Đăng nhập (Login)

- ✅ **Đăng nhập thành công** - Lấy access token và refresh token
- ✅ **Sai mật khẩu** - Kiểm tra từ chối đăng nhập

### 3. API cần xác thực (Authenticated Routes)

- ✅ **Lấy profile** - Test GET /profile với token hợp lệ
- ✅ **Không có token** - Test GET /profile không có token
- ✅ **Cập nhật profile** - Test PUT /profile
- ✅ **Thay đổi mật khẩu** - Test PUT /change-password
- ✅ **Đăng xuất** - Test POST /logout

### 4. Kiểm tra sau thay đổi mật khẩu

- ✅ **Đăng nhập mật khẩu mới** - Verify mật khẩu mới hoạt động
- ✅ **Đăng nhập mật khẩu cũ** - Verify mật khẩu cũ không còn hoạt động

## 🔧 Cấu hình test

### Base URL

```javascript
// Sử dụng từ file config/environment.js
const API_BASE_URL = environment.API_AUTH_URL;
```

### Dữ liệu test

- Sử dụng **Faker.js** để tạo dữ liệu ngẫu nhiên
- Mỗi lần chạy tạo user mới với username/email unique
- Mật khẩu mặc định: `password123`
- Mật khẩu mới: `newPassword456`

### Flow test

1. Tạo user mới → Đăng ký
2. Đăng nhập → Lấy token
3. Test các API cần xác thực
4. Thay đổi mật khẩu
5. Verify mật khẩu mới hoạt động

## 📊 Kết quả mong đợi

Khi chạy thành công, bạn sẽ thấy:

```
✅ 11 tests passed
✅ 0 tests failed
```

## 🐛 Troubleshooting

### Lỗi thường gặp:

1. **"Connection refused"**

   - Đảm bảo server backend đang chạy
   - Kiểm tra cấu hình PORT trong file `.env`

2. **"Database connection failed"**

   - Kiểm tra kết nối database
   - Đảm bảo database đã được migrate

3. **"Validation Error"**
   - Kiểm tra format dữ liệu trong test
   - Verify schema validation trong backend

## 📁 Cấu trúc file

```
src/tests/auth/
├── auth.test.js    # File test chính
└── README.md       # File này
```

## 🔗 Liên quan

- **API Routes:** `src/routes/auth-routes.js`
- **Controller:** `src/controllers/auth-controller.js`
- **Service:** `src/services/auth-service.js`
- **Validator:** `src/validators/auth-validator.js`
- **Environment Config:** `src/config/environment.js`
