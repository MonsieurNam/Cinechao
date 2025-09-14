# Environment Setup Guide

Hướng dẫn cấu hình biến môi trường cho dự án CineChao Backend.

## 🚀 Quick Start

1. **Copy file env.example thành .env:**

   ```bash
   cp env.example .env
   ```

2. **Chỉnh sửa file .env theo môi trường của bạn**

3. **Khởi động server:**
   ```bash
   npm run dev
   ```

## 📋 Các biến môi trường

### Server Configuration

```env
PORT=8080                    # Port server chạy
NODE_ENV=development         # Môi trường (development/production)
```

### API Base URLs

```env
API_BASE_URL=http://localhost:8080           # URL gốc của API
API_AUTH_URL=http://localhost:8080/api/auth  # URL cho authentication
```

### Database Configuration

```env
DB_HOST=localhost           # Host database
DB_PORT=1433               # Port database (SQL Server)
DB_NAME=cinechao_db        # Tên database
DB_USER=sa                 # Username database
DB_PASSWORD=12345          # Password database
DB_DIALECT=mssql           # Loại database
```

### JWT Configuration

```env
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production  # Secret key cho JWT
JWT_EXPIRES_IN=24h         # Thời gian hết hạn access token
JWT_REFRESH_EXPIRES_IN=7d  # Thời gian hết hạn refresh token
```

### Email Configuration (cho reset password)

```env
EMAIL_HOST=smtp.gmail.com   # SMTP host
EMAIL_PORT=587             # SMTP port
EMAIL_USER=your-email@gmail.com      # Email gửi
EMAIL_PASS=your-app-password         # App password (không phải mật khẩu thường)
EMAIL_FROM=your-email@gmail.com      # Email hiển thị người gửi
```

### Swagger Configuration

```env
SWAGGER_TITLE=CineChao API
SWAGGER_DESCRIPTION=API documentation for CineChao movie theater system
SWAGGER_VERSION=1.0.0
```

## 🔧 Cấu hình cho các môi trường khác nhau

### Development

```env
NODE_ENV=development
PORT=8080
API_BASE_URL=http://localhost:8080
```

### Production

```env
NODE_ENV=production
PORT=3000
API_BASE_URL=https://your-domain.com
```

### Testing

```env
NODE_ENV=test
PORT=8081
API_BASE_URL=http://localhost:8081
```

## 📁 Cấu trúc file

```
back-end/
├── .env                    # File config thực tế (không commit)
├── env.example            # File config mẫu
├── src/
│   └── config/
│       └── environment.js  # File load config
└── ENVIRONMENT_SETUP.md    # File này
```

## ⚠️ Lưu ý quan trọng

1. **Không commit file .env** vào git
2. **Luôn sử dụng env.example** làm template
3. **Thay đổi JWT_SECRET** trong production
4. **Cấu hình email** để test tính năng reset password
5. **Kiểm tra kết nối database** trước khi chạy

## 🔗 Liên quan

- **Environment Config:** `src/config/environment.js`
- **Database Config:** `src/config/database.js`
- **Swagger Config:** `src/config/swagger.js`
