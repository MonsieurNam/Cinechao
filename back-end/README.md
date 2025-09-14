# 🎬 CineChao Backend

> **Cinema Management System Backend API** - Hệ thống quản lý rạp chiếu phim chuyên nghiệp

[![Node.js](https://img.shields.io/badge/Node.js-18+-green.svg)](https://nodejs.org/)
[![Express.js](https://img.shields.io/badge/Express.js-4.18+-blue.svg)](https://expressjs.com/)
[![SQL Server](https://img.shields.io/badge/SQL%20Server-2019+-red.svg)](https://www.microsoft.com/en-us/sql-server)
[![Sequelize](https://img.shields.io/badge/Sequelize-6.35+-orange.svg)](https://sequelize.org/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

## 📋 Mục lục

- [Giới thiệu](#-giới-thiệu)
- [Tính năng](#-tính-năng)
- [Tech Stack](#-tech-stack)
- [Cài đặt](#-cài-đặt)
- [API Documentation](#-api-documentation)
- [Database Schema](#-database-schema)
- [Deployment](#-deployment)
- [Team Guidelines](#-team-guidelines)
- [Troubleshooting](#-troubleshooting)

---

## 🎯 Giới thiệu

**CineChao** là hệ thống backend hoàn chỉnh cho việc quản lý rạp chiếu phim, được phát triển bởi **FE Team 5**. Hệ thống cung cấp:

- **RESTful API** đầy đủ cho ứng dụng frontend
- **Quản lý phim, rạp, suất chiếu** một cách chuyên nghiệp
- **Hệ thống đặt vé online** với thanh toán đa dạng
- **Authentication & Authorization** bảo mật cao
- **File upload** và quản lý media với Cloudinary
- **Email notifications** tự động
- **Admin dashboard** để quản lý hệ thống

---

## ✨ Tính năng

### 🔐 Authentication & User Management

- [x] Đăng ký/Đăng nhập với JWT
- [x] Password reset qua email
- [x] Role-based access control (Customer, Employee, Admin)
- [x] Profile management với avatar upload
- [x] Email verification

### 🎬 Movie Management

- [x] CRUD operations cho movies
- [x] Movie categories và filtering
- [x] Image upload cho movie posters
- [x] Movie reviews và ratings
- [x] Search và pagination

### 🏢 Theater & Showtime Management

- [x] Multi-theater support
- [x] Room types (2D, 3D, IMAX, VIP)
- [x] Seat management
- [x] Showtime scheduling
- [x] Real-time seat availability

### 🎫 Booking System

- [x] Online ticket booking
- [x] Seat selection
- [x] Booking confirmation qua email
- [x] Booking history
- [x] Cancellation policies

### 💳 Payment Integration

- [x] VNPay integration
- [x] Stripe payment gateway
- [x] MoMo wallet
- [x] Cash payment support
- [x] Payment verification

### 📊 Analytics & Reports

- [x] Revenue statistics
- [x] Popular movies tracking
- [x] User activity monitoring
- [x] Theater occupancy reports

---

## 🛠 Tech Stack

### **Backend Framework**

- **Node.js 18+** - JavaScript runtime
- **Express.js 4.18+** - Web framework
- **TypeScript** (optional) - Type safety

### **Database**

- **Microsoft SQL Server 2019+** - Primary database
- **Sequelize 6.35+** - SQL ORM
- **SQL Server Management Studio** - Database management

### **Authentication & Security**

- **JSON Web Tokens (JWT)** - Authentication
- **bcryptjs** - Password hashing
- **Helmet** - Security headers
- **CORS** - Cross-origin requests
- **Express Rate Limit** - Rate limiting

### **File Storage & Media**

- **Cloudinary** - Image storage và CDN
- **Multer** - File upload middleware

### **Email Service**

- **Nodemailer** - Email sending
- **Gmail SMTP** / **SendGrid** - Email providers

### **Validation & Documentation**

- **Joi** - Input validation
- **Swagger** - API documentation
- **Jest** - Testing framework

### **Payment Gateways**

- **VNPay** - Vietnamese payment gateway
- **Stripe** - International payments
- **MoMo** - Mobile wallet

### **Development Tools**

- **Nodemon** - Development server
- **ESLint** - Code linting
- **Prettier** - Code formatting
- **Sequelize CLI** - Database migrations

---

## 🚀 Cài đặt

### **Prerequisites**

Đảm bảo đã cài đặt:

- **Node.js 18+** ([Download](https://nodejs.org/))
- **npm 8+** hoặc **yarn**
- **SQL Server 2019+** ([Download](https://www.microsoft.com/en-us/sql-server/sql-server-downloads))
- **SQL Server Management Studio** ([Download](https://docs.microsoft.com/en-us/sql/ssms/download-sql-server-management-studio-ssms))
- **Git** ([Download](https://git-scm.com/))

### **1. Clone Repository**

```bash
# Clone the project
git clone https://github.com/fe-team-5/cinechao-backend.git
cd cinechao-backend/back-end

# Install dependencies
npm install
```

### **2. Database Setup**

#### **Option A: Using SQL Server Management Studio**

1. Mở **SQL Server Management Studio**
2. Connect to your SQL Server instance
3. Tạo database mới:

```sql
CREATE DATABASE cinechao_db;
```

4. Tạo user và gán quyền (optional):

```sql
CREATE LOGIN cinechao_user WITH PASSWORD = 'YourStrongPassword123!';
USE cinechao_db;
CREATE USER cinechao_user FOR LOGIN cinechao_user;
ALTER ROLE db_owner ADD MEMBER cinechao_user;
```

#### **Option B: Using Command Line**

```bash
# Connect to SQL Server
sqlcmd -S localhost -E

# Create database
CREATE DATABASE cinechao_db;
GO
```

### **3. Environment Configuration**

```bash
# Copy environment template
cp .env.example .env

# Edit configuration
nano .env  # hoặc code .env
```

**Cấu hình .env:**

```env
# Application
NODE_ENV=development
PORT=5000

# SQL Server Database
DB_HOST=localhost
DB_PORT=1433
DB_NAME=cinechao_db
DB_USERNAME=sa
DB_PASSWORD=YourStrongPassword123!
DB_DIALECT=mssql

# JWT Configuration
JWT_SECRET=your-super-secret-jwt-key-here-should-be-very-long
JWT_EXPIRE=7d
JWT_REFRESH_SECRET=your-refresh-token-secret-key
JWT_REFRESH_EXPIRE=30d

# Email Configuration
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your-email@gmail.com
EMAIL_PASS=your-app-password
EMAIL_FROM=noreply@cinechao.com

# Cloudinary (optional)
CLOUDINARY_CLOUD_NAME=your-cloud-name
CLOUDINARY_API_KEY=your-api-key
CLOUDINARY_API_SECRET=your-api-secret

# Payment Gateways (optional)
VNPAY_TMN_CODE=your-vnpay-tmn-code
VNPAY_SECRET_KEY=your-vnpay-secret-key
STRIPE_SECRET_KEY=sk_test_your-stripe-secret-key
MOMO_PARTNER_CODE=your-momo-partner-code

# URLs
CLIENT_URL=http://localhost:3000
API_URL=http://localhost:5000
```

### **4. Database Migration & Seeding**

```bash
# Run database migrations
npm run migrate

# Seed initial data
npm run seed

# Create admin account
npm run create-admin
```

### **5. Start Development Server**

```bash
# Start in development mode
npm run dev

# Or start in production mode
npm start
```

Server sẽ chạy tại: **http://localhost:5000**

### **6. Verify Installation**

```bash
# Test API endpoints
curl http://localhost:5000/api/health

# Check API documentation
open http://localhost:5000/api-docs
```

---

## 📚 API Documentation

### **Swagger Documentation**

API documentation có sẵn tại: **http://localhost:5000/api-docs**

### **Main Endpoints**

#### **Authentication**

```
POST   /api/auth/register     # Đăng ký user mới
POST   /api/auth/login        # Đăng nhập
POST   /api/auth/logout       # Đăng xuất
POST   /api/auth/forgot-password  # Quên mật khẩu
PUT    /api/auth/reset-password   # Reset mật khẩu
GET    /api/auth/profile      # Lấy thông tin profile
PUT    /api/auth/profile      # Cập nhật profile
```

#### **Movies**

```
GET    /api/movies            # Lấy danh sách phim
GET    /api/movies/:id        # Lấy thông tin 1 phim
POST   /api/movies            # Tạo phim mới (Admin)
PUT    /api/movies/:id        # Cập nhật phim (Admin)
DELETE /api/movies/:id        # Xóa phim (Admin)
GET    /api/movies/:id/showtimes  # Lấy suất chiếu của phim
```

#### **Bookings**

```
GET    /api/bookings          # Lấy danh sách booking
POST   /api/bookings          # Tạo booking mới
GET    /api/bookings/:id      # Lấy thông tin booking
PUT    /api/bookings/:id      # Cập nhật booking
DELETE /api/bookings/:id      # Hủy booking
```

#### **Theaters**

```
GET    /api/theaters          # Lấy danh sách rạp
GET    /api/theaters/:id      # Lấy thông tin rạp
GET    /api/theaters/:id/showtimes  # Lấy suất chiếu của rạp
```

#### **Users** (Admin only)

```
GET    /api/users             # Lấy danh sách users
GET    /api/users/:id         # Lấy thông tin user
PUT    /api/users/:id         # Cập nhật user
DELETE /api/users/:id         # Xóa user
```

### **Response Format**

**Success Response:**

```json
{
  "success": true,
  "message": "Operation successful",
  "data": { ... }
}
```

**Error Response:**

```json
{
  "success": false,
  "message": "Error message",
  "errors": [
    {
      "field": "email",
      "message": "Email is required"
    }
  ]
}
```

**Paginated Response:**

```json
{
  "success": true,
  "message": "Data retrieved successfully",
  "data": [...],
  "pagination": {
    "total": 100,
    "page": 1,
    "limit": 10,
    "pages": 10,
    "hasNext": true,
    "hasPrev": false
  }
}
```

---

## 🗄️ Database Schema

### **Core Tables**

#### **Users**

```sql
CREATE TABLE Users (
  id UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWID(),
  name NVARCHAR(100) NOT NULL,
  email NVARCHAR(255) UNIQUE NOT NULL,
  password NVARCHAR(255) NOT NULL,
  role NVARCHAR(20) DEFAULT 'customer',
  phone NVARCHAR(20),
  avatar NVARCHAR(500),
  isActive BIT DEFAULT 1,
  emailVerified BIT DEFAULT 0,
  createdAt DATETIME2 DEFAULT GETDATE(),
  updatedAt DATETIME2 DEFAULT GETDATE()
);
```

#### **Movies**

```sql
CREATE TABLE Movies (
  id UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWID(),
  title NVARCHAR(255) NOT NULL,
  description NTEXT,
  duration INT NOT NULL,
  director NVARCHAR(255),
  cast NTEXT,
  genre NVARCHAR(500),
  releaseDate DATE,
  rating NVARCHAR(10),
  language NVARCHAR(50) DEFAULT 'Vietnamese',
  poster NTEXT,
  trailer NVARCHAR(500),
  status NVARCHAR(20) DEFAULT 'coming-soon',
  averageRating DECIMAL(3,2) DEFAULT 0,
  totalReviews INT DEFAULT 0,
  createdAt DATETIME2 DEFAULT GETDATE(),
  updatedAt DATETIME2 DEFAULT GETDATE()
);
```

#### **Theaters**

```sql
CREATE TABLE Theaters (
  id UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWID(),
  name NVARCHAR(255) NOT NULL,
  address NVARCHAR(500),
  city NVARCHAR(100),
  district NVARCHAR(100),
  coordinates NVARCHAR(100),
  facilities NTEXT,
  isActive BIT DEFAULT 1,
  createdAt DATETIME2 DEFAULT GETDATE(),
  updatedAt DATETIME2 DEFAULT GETDATE()
);
```

#### **Bookings**

```sql
CREATE TABLE Bookings (
  id UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWID(),
  userId UNIQUEIDENTIFIER FOREIGN KEY REFERENCES Users(id),
  showtimeId UNIQUEIDENTIFIER FOREIGN KEY REFERENCES Showtimes(id),
  totalPrice DECIMAL(10,2) NOT NULL,
  status NVARCHAR(20) DEFAULT 'pending',
  paymentMethod NVARCHAR(20),
  paymentStatus NVARCHAR(20) DEFAULT 'pending',
  bookingCode NVARCHAR(50) UNIQUE,
  createdAt DATETIME2 DEFAULT GETDATE(),
  updatedAt DATETIME2 DEFAULT GETDATE()
);
```

### **Relationships**

- **Users** → **Bookings** (1:n)
- **Movies** → **Showtimes** (1:n)
- **Theaters** → **Showtimes** (1:n)
- **Showtimes** → **Bookings** (1:n)
- **Bookings** → **BookingSeats** (1:n)

### **Database Commands**

```bash
# Generate migration
npm run migrate:create add-users-table

# Run migrations
npm run migrate

# Undo last migration
npm run migrate:undo

# Generate seeders
npx sequelize-cli seed:generate --name demo-users

# Run seeders
npm run db:seed

# Undo seeders
npm run db:seed:undo
```

---

## 🚀 Deployment

### **Production Environment Setup**

#### **1. Prepare SQL Server**

```sql
-- Create production database
CREATE DATABASE cinechao_production;

-- Create production user
CREATE LOGIN cinechao_prod WITH PASSWORD = 'VeryStrongProductionPassword123!';
USE cinechao_production;
CREATE USER cinechao_prod FOR LOGIN cinechao_prod;
ALTER ROLE db_owner ADD MEMBER cinechao_prod;
```

#### **2. Environment Variables**

```env
NODE_ENV=production
DB_HOST=your-production-sql-server.com
DB_PORT=1433
DB_NAME=cinechao_production
DB_USERNAME=cinechao_prod
DB_PASSWORD=VeryStrongProductionPassword123!

# Use secure JWT secrets
JWT_SECRET=very-long-and-secure-production-jwt-secret
JWT_REFRESH_SECRET=very-long-and-secure-refresh-secret

# Production URLs
CLIENT_URL=https://cinechao.com
API_URL=https://api.cinechao.com
```

#### **3. Server Setup**

```bash
# Install PM2 for process management
npm install -g pm2

# Build và start application
npm run build
pm2 start ecosystem.config.js --env production

# Setup PM2 startup
pm2 startup
pm2 save
```

#### **4. Nginx Configuration**

```nginx
server {
    listen 80;
    server_name api.cinechao.com;

    location / {
        proxy_pass http://localhost:5000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }
}
```

### **Docker Deployment**

```dockerfile
# Dockerfile
FROM node:18-alpine

WORKDIR /app

COPY package*.json ./
RUN npm ci --only=production

COPY . .

EXPOSE 5000

CMD ["npm", "start"]
```

```yaml
# docker-compose.yml
version: "3.8"
services:
  api:
    build: .
    ports:
      - "5000:5000"
    environment:
      - NODE_ENV=production
      - DB_HOST=sqlserver
    depends_on:
      - sqlserver

  sqlserver:
    image: mcr.microsoft.com/mssql/server:2019-latest
    environment:
      - ACCEPT_EULA=Y
      - SA_PASSWORD=YourStrongPassword123!
    ports:
      - "1433:1433"
    volumes:
      - sqlserver_data:/var/opt/mssql

volumes:
  sqlserver_data:
```

---

## 👥 Team Guidelines

### **Git Workflow**

```bash
# Feature development
git checkout -b feature/movie-management
git add .
git commit -m "feat: add movie CRUD operations"
git push origin feature/movie-management

# Create Pull Request for review
```

### **Commit Convention**

```bash
feat: add new feature
fix: bug fix
docs: update documentation
style: code formatting
refactor: code refactoring
test: add tests
chore: maintenance tasks
```

### **Code Review Checklist**

- [ ] Code follows style guidelines
- [ ] Functions are properly documented
- [ ] Error handling is implemented
- [ ] Security considerations addressed
- [ ] Tests are written and passing
- [ ] Database queries are optimized
- [ ] API endpoints are documented

### **Development Workflow**

1. **Setup development environment**
2. **Create feature branch**
3. **Implement feature với tests**
4. **Run linting và formatting**
5. **Submit Pull Request**
6. **Code review và feedback**
7. **Merge to main branch**
8. **Deploy to staging/production**

### **Testing Strategy**

```bash
# Run all tests
npm test

# Run tests with coverage
npm run test:coverage

# Run specific test file
npm test -- auth.test.js

# Run tests in watch mode
npm run test:watch
```

---

## 🔧 Troubleshooting

### **Common Issues**

#### **Database Connection Issues**

```bash
# Error: Login failed for user 'sa'
# Solution: Check SQL Server authentication mode
```

1. Mở **SQL Server Configuration Manager**
2. Restart **SQL Server** service
3. Check **SQL Server Authentication** mode
4. Verify **firewall settings** cho port 1433

#### **JWT Token Issues**

```bash
# Error: jwt malformed
# Solution: Check JWT_SECRET in .env file
```

#### **File Upload Issues**

```bash
# Error: Cloudinary upload failed
# Solution: Verify Cloudinary credentials
```

#### **Email Service Issues**

```bash
# Error: Invalid login
# Solution: Enable "Less secure app access" or use App Password
```

### **Performance Optimization**

#### **Database Optimization**

```sql
-- Add indexes for frequently queried fields
CREATE INDEX IX_Movies_Status ON Movies(status);
CREATE INDEX IX_Users_Email ON Users(email);
CREATE INDEX IX_Bookings_UserId ON Bookings(userId);
```

#### **API Optimization**

```javascript
// Use pagination for large datasets
app.get("/api/movies", (req, res) => {
  const { page = 1, limit = 10 } = req.query;
  // ... pagination logic
});

// Implement caching
const cache = require("memory-cache");
app.get("/api/movies", (req, res) => {
  const cached = cache.get("movies");
  if (cached) return res.json(cached);
  // ... fetch and cache data
});
```

### **Monitoring & Logging**

```javascript
// Setup structured logging
const winston = require("winston");

const logger = winston.createLogger({
  level: "info",
  format: winston.format.json(),
  transports: [
    new winston.transports.File({ filename: "error.log", level: "error" }),
    new winston.transports.File({ filename: "combined.log" }),
  ],
});
```

### **Security Best Practices**

- ✅ Validate tất cả input data
- ✅ Use parameterized queries (Sequelize tự động handle)
- ✅ Implement rate limiting
- ✅ Use HTTPS trong production
- ✅ Regular security updates
- ✅ Environment variables cho sensitive data
- ✅ Input sanitization
- ✅ SQL injection prevention

---

## 📞 Support

### **Documentation Links**

- [Express.js Documentation](https://expressjs.com/en/4x/api.html)
- [Sequelize Documentation](https://sequelize.org/docs/v6/)
- [SQL Server Documentation](https://docs.microsoft.com/en-us/sql/)
- [JWT Documentation](https://jwt.io/introduction)
- [Cloudinary Documentation](https://cloudinary.com/documentation)

### **Team Contact**

- **Project Lead**: [Team Lead Email]
- **Backend Team**: [Backend Team Email]
- **Repository**: [GitHub Repository URL]
- **Documentation**: [Wiki/Docs URL]

### **Issue Reporting**

Báo cáo bugs hoặc feature requests tại [GitHub Issues](https://github.com/fe-team-5/cinechao-backend/issues)

---

**Made with ❤️ by FE Team 5**

_Happy Coding! 🚀_
