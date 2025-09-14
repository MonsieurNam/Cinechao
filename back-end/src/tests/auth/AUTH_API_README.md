# 🔐 CineChao Auth APIs Documentation

## 📋 Tổng quan

Hệ thống Authentication của CineChao cung cấp đầy đủ các API để quản lý xác thực và phân quyền người dùng. Hệ thống hỗ trợ 3 vai trò chính: **Member**, **Employee**, và **Admin**.

## 🚀 Cài đặt và Chạy

### 1. Cài đặt dependencies

```bash
npm install
```

### 2. Cấu hình Environment Variables

Tạo file `.env` với các biến sau:

```env
# Database
DB_USERNAME=sa
DB_PASSWORD=your_password
DB_NAME=cinechao_db
DB_HOST=localhost
DB_PORT=1433

# JWT
JWT_SECRET=your_jwt_secret_key
JWT_EXPIRES_IN=24h

# Email (cho forgot password)
EMAIL_USER=your_email@gmail.com
EMAIL_PASSWORD=your_app_password
```

### 3. Khởi động server

```bash
npm run dev
```

Server sẽ chạy tại: `http://localhost:8080` (hoặc port được cấu hình trong file `.env`)

## 📚 API Endpoints

### 🔑 Authentication APIs

**Base URL:** `http://localhost:8080/api/auth` (có thể thay đổi trong file `.env`)

#### 1. **POST** `/api/auth/register`

**Đăng ký tài khoản mới (chỉ dành cho Guest → Member)**

**Request Body:**

```json
{
  "username": "user123",
  "password": "password123",
  "confirmPassword": "password123",
  "fullName": "Nguyễn Văn A",
  "email": "user@example.com",
  "phoneNumber": "0123456789",
  "address": "123 Đường ABC, Quận 1, TP.HCM"
}
```

**Response:**

```json
{
  "success": true,
  "message": "Đăng ký tài khoản thành công! Vui lòng đăng nhập.",
  "data": {
    "user": {
      "id": "a1b2c3d4-e5f6-7890-1234-567890abcdef",
      "username": "user123",
      "fullName": "Nguyễn Văn A",
      "email": "user@example.com",
      "role": "member",
      "status": 1
    }
  }
}
```

#### 2. **POST** `/api/auth/login`

**Đăng nhập hệ thống**

**Request Body:**

```json
{
  "username": "user123",
  "password": "password123"
}
```

**Response:**

```json
{
  "success": true,
  "message": "Đăng nhập thành công!",
  "data": {
    "user": {
      "id": "a1b2c3d4-e5f6-7890-1234-567890abcdef",
      "username": "user123",
      "fullName": "Nguyễn Văn A",
      "email": "user@example.com",
      "role": "member",
      "status": 1
    },
    "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

#### 3. **POST** `/api/auth/refresh-token`

**Làm mới access token**

**Request Body:**

```json
{
  "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

**Response:**

```json
{
  "success": true,
  "message": "Token đã được làm mới thành công!",
  "data": {
    "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

#### 4. **POST** `/api/auth/logout`

**Đăng xuất (yêu cầu authentication)**

**Headers:**

```
Authorization: Bearer <access_token>
```

**Response:**

```json
{
  "success": true,
  "message": "Logged out successfully"
}
```

#### 5. **POST** `/api/auth/forgot-password`

**Gửi OTP để đặt lại mật khẩu**

**Request Body:**

```json
{
  "email": "user@example.com"
}
```

**Response:**

```json
{
  "success": true,
  "message": "OTP has been sent to your email address!",
  "data": {
    "email": "user@example.com"
  }
}
```

#### 6. **POST** `/api/auth/reset-password`

**Đặt lại mật khẩu với OTP**

**Request Body:**

```json
{
  "email": "user@example.com",
  "otp": "123456",
  "newPassword": "newpassword123",
  "confirmPassword": "newpassword123"
}
```

**Response:**

```json
{
  "success": true,
  "message": "Password has been reset successfully!"
}
```

#### 7. **GET** `/api/auth/profile`

**Lấy thông tin cá nhân (yêu cầu authentication)**

**Headers:**

```
Authorization: Bearer <access_token>
```

**Response:**

```json
{
  "success": true,
  "data": {
    "id": "a1b2c3d4-e5f6-7890-1234-567890abcdef",
    "username": "user123",
    "fullName": "Nguyễn Văn A",
    "email": "user@example.com",
    "phoneNumber": "0123456789",
    "address": "123 Đường ABC, Quận 1, TP.HCM",
    "role": "member",
    "status": 1,
    "createdAt": "2024-01-01T00:00:00.000Z"
  }
}
```

## 🔒 Authentication & Authorization

### JWT Token Structure

```json
{
  "id": "user_uuid",
  "username": "user123",
  "role": "member|employee|admin",
  "email": "user@example.com",
  "iat": 1640995200,
  "exp": 1641081600
}
```

### Sử dụng Token

```javascript
// Thêm token vào header
const headers = {
  Authorization: `Bearer ${accessToken}`,
  "Content-Type": "application/json",
};

// Ví dụ với axios
axios.get("/api/auth/profile", { headers });
```

### Role-based Access Control

- **Member**: Đặt vé, quản lý vé đã đặt
- **Employee**: Bán vé, quản lý đặt vé
- **Admin**: Quản lý hệ thống (phim, phòng chiếu, nhân viên, khuyến mãi)

## 🧪 Testing

### Chạy test tự động

```bash
node test-auth.js
```

### Test thủ công với Postman/Insomnia

1. **Import collection** từ Swagger docs: `http://localhost:8080/api-docs` (hoặc URL được cấu hình)
2. **Set environment variables** cho base URL: `http://localhost:8080` (hoặc URL được cấu hình)
3. **Test theo thứ tự**:
   - Register → Login → Get Profile → Refresh Token → Logout

## 📝 Validation Rules

### Register Validation

- `username`: 3-50 ký tự, chỉ chữ cái và số
- `password`: 6-50 ký tự
- `confirmPassword`: phải khớp với password
- `fullName`: 2-100 ký tự
- `email`: định dạng email hợp lệ
- `phoneNumber`: 10-11 số (optional)
- `address`: tối đa 255 ký tự (optional)

### Login Validation

- `username`: 3-50 ký tự
- `password`: 6 ký tự trở lên

### Forgot Password Validation

- `email`: định dạng email hợp lệ

### Reset Password Validation

- `email`: định dạng email hợp lệ
- `otp`: 6 số
- `newPassword`: 6-50 ký tự
- `confirmPassword`: phải khớp với newPassword

## ⚠️ Error Handling

### Common Error Responses

**400 - Bad Request (Validation Error)**

```json
{
  "success": false,
  "error": {
    "message": "Validation Error",
    "details": ["Username phải có ít nhất 3 ký tự"]
  }
}
```

**401 - Unauthorized**

```json
{
  "success": false,
  "error": {
    "message": "User/password is invalid. Please try again!"
  }
}
```

**403 - Forbidden**

```json
{
  "success": false,
  "error": {
    "message": "Bạn không có quyền truy cập vào tài nguyên này."
  }
}
```

**404 - Not Found**

```json
{
  "success": false,
  "error": {
    "message": "Email not found in our system!"
  }
}
```

## 🔧 Configuration

### Environment Variables

| Variable         | Description            | Default  |
| ---------------- | ---------------------- | -------- |
| `JWT_SECRET`     | Secret key cho JWT     | Required |
| `JWT_EXPIRES_IN` | Thời hạn access token  | `24h`    |
| `EMAIL_USER`     | Email để gửi OTP       | Required |
| `EMAIL_PASSWORD` | App password cho email | Required |

### Database Roles

| Role ID | Role Name | Description            |
| ------- | --------- | ---------------------- |
| 1       | member    | Khách hàng thành viên  |
| 2       | employee  | Nhân viên bán vé       |
| 3       | admin     | Quản trị viên hệ thống |

## 📞 Support

Nếu có vấn đề hoặc cần hỗ trợ, vui lòng liên hệ:

- **Email**: support@cinechao.com
- **Documentation**: `http://localhost:8080/api-docs` (hoặc URL được cấu hình)

---

**🎬 CineChao - Hệ thống quản lý rạp chiếu phim chuyên nghiệp**
