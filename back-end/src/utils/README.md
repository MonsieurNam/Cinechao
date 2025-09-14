# �� Utils

> **Utility Layer** - Các hàm tiện ích và helper functions

## 📋 Mục đích

Utils chứa các function tiện ích được sử dụng xuyên suốt ứng dụng:

- Database utilities và helpers
- JWT token operations
- Email service functions
- Validation helpers
- Response formatters
- Common utilities

## 📁 Cấu trúc

```
utils/
├── database.js        # SQL Server database utilities
├── email.js           # Email service functions
├── jwt.js             # JWT token utilities
├── validators.js      # Input validation helpers
├── response.js        # API response formatters
├── constants.js       # Application constants
└── index.js           # Utils aggregator
```

## 🎯 Utility Pattern

### Cấu trúc chuẩn cho utility files:

```javascript
/**
 * Utility Functions
 * Description of what this utility module does
 */

// Import dependencies
const dependency = require("dependency");

/**
 * Utility function description
 * @param {type} param - Parameter description
 * @returns {type} Return description
 */
const utilityFunction = (param) => {
  // Implementation
  return result;
};

// Export functions
module.exports = {
  utilityFunction,
};
```

---

## 🗄️ Database Utilities

### File: `database.js`

Các tiện ích cho SQL Server database operations.

```javascript
const { Sequelize, Op } = require("sequelize");
const { sequelize } = require("../config/database");

/**
 * Database Connection Utilities
 */

/**
 * Connect to SQL Server database
 * @returns {Promise<Object>} Connection instance
 */
const connectDB = async () => {
  try {
    console.log("🔌 Connecting to SQL Server...");

    // Test the connection
    await sequelize.authenticate();
    console.log("✅ SQL Server connected successfully!");

    // Handle connection events
    sequelize.connectionManager.pool.on("error", (err) => {
      console.error("❌ SQL Server connection error:", err);
    });

    sequelize.connectionManager.pool.on("disconnected", () => {
      console.log("⚠️ SQL Server disconnected");
    });

    return sequelize;
  } catch (error) {
    console.error("❌ Database connection failed:", error.message);
    process.exit(1);
  }
};

/**
 * Close database connection gracefully
 */
const disconnectDB = async () => {
  try {
    await sequelize.close();
    console.log("📦 SQL Server connection closed");
  } catch (error) {
    console.error("❌ Error closing database connection:", error);
  }
};

/**
 * Check if database is connected
 * @returns {Promise<boolean>} Connection status
 */
const isConnected = async () => {
  try {
    await sequelize.authenticate();
    return true;
  } catch (error) {
    return false;
  }
};

/**
 * Build pagination options for Sequelize queries
 * @param {number} page - Page number (1-based)
 * @param {number} limit - Items per page
 * @returns {Object} Sequelize pagination options
 */
const buildPaginationOptions = (page = 1, limit = 10) => {
  const offset = (page - 1) * limit;
  return {
    offset,
    limit: parseInt(limit),
  };
};

/**
 * Format pagination response
 * @param {Object} result - Sequelize findAndCountAll result
 * @param {number} page - Current page
 * @param {number} limit - Items per page
 * @returns {Object} Formatted pagination data
 */
const formatPaginationResponse = (result, page, limit) => {
  const { count: total, rows: data } = result;
  const pages = Math.ceil(total / limit);

  return {
    data,
    pagination: {
      total,
      page: parseInt(page),
      limit: parseInt(limit),
      pages,
      hasNext: page < pages,
      hasPrev: page > 1,
    },
  };
};

/**
 * Build search conditions for Sequelize
 * @param {string} searchTerm - Search term
 * @param {Array} searchFields - Fields to search in
 * @returns {Object} Sequelize where conditions
 */
const buildSearchConditions = (searchTerm, searchFields = []) => {
  if (!searchTerm || searchFields.length === 0) {
    return {};
  }

  return {
    [Op.or]: searchFields.map((field) => ({
      [field]: {
        [Op.like]: `%${searchTerm}%`,
      },
    })),
  };
};

/**
 * Build date range filter
 * @param {string} startDate - Start date (ISO string)
 * @param {string} endDate - End date (ISO string)
 * @param {string} dateField - Database field name
 * @returns {Object} Sequelize date filter
 */
const buildDateRangeFilter = (startDate, endDate, dateField = "createdAt") => {
  const filter = {};

  if (startDate || endDate) {
    filter[dateField] = {};

    if (startDate) {
      filter[dateField][Op.gte] = new Date(startDate);
    }

    if (endDate) {
      filter[dateField][Op.lte] = new Date(endDate);
    }
  }

  return filter;
};

/**
 * Execute database transaction
 * @param {Function} callback - Transaction callback function
 * @returns {Promise} Transaction result
 */
const executeTransaction = async (callback) => {
  const transaction = await sequelize.transaction();

  try {
    const result = await callback(transaction);
    await transaction.commit();
    return result;
  } catch (error) {
    await transaction.rollback();
    throw error;
  }
};

module.exports = {
  connectDB,
  disconnectDB,
  isConnected,
  buildPaginationOptions,
  formatPaginationResponse,
  buildSearchConditions,
  buildDateRangeFilter,
  executeTransaction,
};
```

---

## 📧 Email Service

### File: `email.js`

Email service utilities sử dụng Nodemailer.

```javascript
const nodemailer = require("nodemailer");

/**
 * Email Configuration and Utilities
 */

/**
 * Create nodemailer transporter
 * @returns {Object} Nodemailer transporter
 */
const createTransporter = () => {
  return nodemailer.createTransporter({
    host: process.env.EMAIL_HOST,
    port: process.env.EMAIL_PORT,
    secure: false, // true for 465, false for other ports
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
  });
};

/**
 * Send email
 * @param {Object} options - Email options
 * @returns {Promise} Send result
 */
const sendEmail = async ({ to, subject, text, html }) => {
  try {
    const transporter = createTransporter();

    const mailOptions = {
      from: process.env.EMAIL_FROM,
      to,
      subject,
      text,
      html,
    };

    const result = await transporter.sendMail(mailOptions);
    console.log("✅ Email sent successfully:", result.messageId);
    return result;
  } catch (error) {
    console.error("❌ Email sending failed:", error);
    throw new Error("Failed to send email");
  }
};

/**
 * Send welcome email to new users
 * @param {string} email - User email
 * @param {string} name - User name
 * @returns {Promise} Send result
 */
const sendWelcomeEmail = async (email, name) => {
  const subject = "Chào mừng đến với CineChao!";
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h1 style="color: #f97316;">🎬 Chào mừng đến với CineChao!</h1>
      <p>Xin chào <strong>${name}</strong>,</p>
      <p>Cảm ơn bạn đã đăng ký tài khoản tại CineChao - hệ thống đặt vé xem phim trực tuyến.</p>
      <p>Bạn có thể bắt đầu khám phá và đặt vé các bộ phim yêu thích ngay bây giờ!</p>
      <hr>
      <p><small>Đây là email tự động, vui lòng không reply.</small></p>
    </div>
  `;

  return sendEmail({ to: email, subject, html });
};

/**
 * Send password reset email
 * @param {string} email - User email
 * @param {string} resetToken - Reset token
 * @returns {Promise} Send result
 */
const sendPasswordResetEmail = async (email, resetToken) => {
  const resetUrl = `${process.env.CLIENT_URL}/reset-password/${resetToken}`;
  const subject = "Đặt lại mật khẩu CineChao";
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h1 style="color: #f97316;">🔐 Đặt lại mật khẩu</h1>
      <p>Bạn đã yêu cầu đặt lại mật khẩu cho tài khoản CineChao.</p>
      <p>Click vào link sau để đặt lại mật khẩu:</p>
      <a href="${resetUrl}" style="background: #f97316; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px;">Đặt lại mật khẩu</a>
      <p><small>Link này sẽ hết hạn sau 10 phút.</small></p>
      <hr>
      <p><small>Nếu bạn không yêu cầu đặt lại mật khẩu, vui lòng bỏ qua email này.</small></p>
    </div>
  `;

  return sendEmail({ to: email, subject, html });
};

/**
 * Send booking confirmation email
 * @param {string} email - User email
 * @param {Object} booking - Booking details
 * @returns {Promise} Send result
 */
const sendBookingConfirmation = async (email, booking) => {
  const subject = "Xác nhận đặt vé thành công - CineChao";
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h1 style="color: #f97316;">🎟️ Đặt vé thành công!</h1>
      <p>Cảm ơn bạn đã đặt vé tại CineChao.</p>
      <div style="background: #f9f9f9; padding: 15px; border-radius: 5px; margin: 20px 0;">
        <h3>Thông tin đặt vé:</h3>
        <p>Mã đặt vé: <strong>${booking.bookingCode}</strong></p>
        <p>Phim: <strong>${booking.movie.title}</strong></p>
        <p>Suất chiếu: <strong>${new Date(booking.showtime.startTime).toLocaleString("vi-VN")}</strong></p>
        <p>Rạp: <strong>${booking.theater.name}</strong></p>
        <p>Ghế: <strong>${booking.seats.map((s) => s.number).join(", ")}</strong></p>
        <p>Tổng tiền: <strong>${booking.totalPrice.toLocaleString("vi-VN")} VNĐ</strong></p>
        <p>Vui lòng mang mã đặt vé này đến rạp để nhận vé.</p>
      </div>
      <hr>
      <p><small>Đây là email tự động, vui lòng không reply.</small></p>
    </div>
  `;

  return sendEmail({ to: email, subject, html });
};

module.exports = {
  sendEmail,
  sendWelcomeEmail,
  sendPasswordResetEmail,
  sendBookingConfirmation,
};
```

---

## 🔐 JWT Utilities

### File: `jwt.js`

JWT token management utilities.

```javascript
const jwt = require("jsonwebtoken");
const crypto = require("crypto");

/**
 * JWT Token Utilities
 */

/**
 * Generate JWT access token
 * @param {string|Object} payload - Token payload (user ID or user object)
 * @param {string} expiresIn - Token expiration time
 * @returns {string} JWT token
 */
const generateToken = (payload, expiresIn = process.env.JWT_EXPIRE) => {
  return jwt.sign(
    typeof payload === "string" ? { id: payload } : payload,
    process.env.JWT_SECRET,
    { expiresIn }
  );
};

/**
 * Generate JWT refresh token
 * @param {string} userId - User ID
 * @returns {string} Refresh token
 */
const generateRefreshToken = (userId) => {
  return jwt.sign(
    { id: userId, type: "refresh" },
    process.env.JWT_REFRESH_SECRET,
    { expiresIn: process.env.JWT_REFRESH_EXPIRE }
  );
};

/**
 * Verify JWT token
 * @param {string} token - JWT token
 * @returns {Object} Decoded token
 */
const verifyToken = (token) => {
  try {
    return jwt.verify(token, process.env.JWT_SECRET);
  } catch (error) {
    throw new Error("Invalid or expired token");
  }
};

/**
 * Verify refresh token
 * @param {string} token - Refresh token
 * @returns {Object} Decoded token
 */
const verifyRefreshToken = (token) => {
  try {
    const decoded = jwt.verify(token, process.env.JWT_REFRESH_SECRET);
    if (decoded.type !== "refresh") {
      throw new Error("Invalid token type");
    }
    return decoded;
  } catch (error) {
    throw new Error("Invalid or expired refresh token");
  }
};

/**
 * Generate random token for password reset
 * @param {number} length - Token length
 * @returns {string} Random token
 */
const generateRandomToken = (length = 32) => {
  return crypto.randomBytes(length).toString("hex");
};

/**
 * Hash token for database storage
 * @param {string} token - Token to hash
 * @returns {string} Hashed token
 */
const hashToken = (token) => {
  return crypto.createHash("sha256").update(token).digest("hex");
};

/**
 * Extract token from Authorization header
 * @param {string} authHeader - Authorization header
 * @returns {string|null} Extracted token
 */
const extractTokenFromHeader = (authHeader) => {
  if (authHeader && authHeader.startsWith("Bearer ")) {
    return authHeader.slice(7);
  }
  return null;
};

module.exports = {
  generateToken,
  generateRefreshToken,
  verifyToken,
  verifyRefreshToken,
  generateRandomToken,
  hashToken,
  extractTokenFromHeader,
};
```

---

## ✅ Validation Utilities

### File: `validators.js`

Input validation helper functions.

```javascript
const { Sequelize } = require("sequelize");

/**
 * Validation Utilities
 */

/**
 * Validate email format
 * @param {string} email - Email to validate
 * @returns {boolean} Is valid email
 */
const isValidEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

/**
 * Validate UUID format
 * @param {string} id - UUID to validate
 * @returns {boolean} Is valid UUID
 */
const isValidUUID = (id) => {
  const uuidRegex =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
  return uuidRegex.test(id);
};

/**
 * Validate phone number (Vietnamese format)
 * @param {string} phone - Phone number to validate
 * @returns {boolean} Is valid phone
 */
const isValidPhone = (phone) => {
  const phoneRegex = /^(0[3|5|7|8|9])+([0-9]{8})$/;
  return phoneRegex.test(phone);
};

/**
 * Validate password strength
 * @param {string} password - Password to validate
 * @returns {Object} Validation result with errors
 */
const validatePassword = (password) => {
  const errors = [];

  if (password.length < 8) {
    errors.push("Password must be at least 8 characters long");
  }

  if (!/[A-Z]/.test(password)) {
    errors.push("Password must contain at least one uppercase letter");
  }

  if (!/[a-z]/.test(password)) {
    errors.push("Password must contain at least one lowercase letter");
  }

  if (!/\d/.test(password)) {
    errors.push("Password must contain at least one number");
  }

  if (!/[!@#$%^&*(),.?":{}|<>]/.test(password)) {
    errors.push("Password must contain at least one special character");
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
};

/**
 * Validate date range
 * @param {string} startDate - Start date
 * @param {string} endDate - End date
 * @returns {boolean} Is valid date range
 */
const isValidDateRange = (startDate, endDate) => {
  const start = new Date(startDate);
  const end = new Date(endDate);

  return (
    start instanceof Date &&
    end instanceof Date &&
    !isNaN(start) &&
    !isNaN(end) &&
    start < end
  );
};

/**
 * Validate file type
 * @param {string} filename - File name
 * @param {Array} allowedTypes - Allowed file extensions
 * @returns {boolean} Is valid file type
 */
const isValidFileType = (
  filename,
  allowedTypes = ["jpg", "jpeg", "png", "gif"]
) => {
  const extension = filename.split(".").pop().toLowerCase();
  return allowedTypes.includes(extension);
};

/**
 * Sanitize string input
 * @param {string} input - Input string
 * @returns {string} Sanitized string
 */
const sanitizeString = (input) => {
  if (typeof input !== "string") return "";

  return input
    .trim()
    .replace(/[<>]/g, "") // Remove potential HTML tags
    .replace(/['"]/g, "") // Remove quotes
    .slice(0, 1000); // Limit length
};

/**
 * Validate Vietnamese name
 * @param {string} name - Name to validate
 * @returns {boolean} Is valid Vietnamese name
 */
const isValidVietnameseName = (name) => {
  const vietnameseNameRegex =
    /^[a-zA-ZÀÁÂÃÈÉÊÌÍÒÓÔÕÙÚĂĐĨŨƠàáâãèéêìíòóôõùúăđĩũơƯĂẠẢẤẦẨẪẬẮẰẲẴẶẸẺẼỀỀỂưăạảấầẩẫậắằẳẵặẹẻẽềềểỄỆỈỊỌỎỐỒỔỖỘỚỜỞỠỢỤỦỨỪễệỉịọỏốồổỗộớờởỡợụủứừỬỮỰỲỴÝỶỸửữựỳỵýỷỹ\s]+$/;
  return vietnameseNameRegex.test(name);
};

module.exports = {
  isValidEmail,
  isValidUUID,
  isValidPhone,
  validatePassword,
  isValidDateRange,
  isValidFileType,
  sanitizeString,
  isValidVietnameseName,
};
```

---

## 📤 Response Utilities

### File: `response.js`

API response formatting utilities.

```javascript
/**
 * API Response Formatting Utilities
 */

/**
 * Success response formatter
 * @param {any} data - Response data
 * @param {string} message - Success message
 * @param {number} statusCode - HTTP status code
 * @returns {Object} Formatted response
 */
const successResponse = (
  data = null,
  message = "Success",
  statusCode = 200
) => {
  const response = {
    success: true,
    message,
    data,
  };

  return { response, statusCode };
};

/**
 * Error response formatter
 * @param {string} message - Error message
 * @param {number} statusCode - HTTP status code
 * @param {Array} errors - Validation errors
 * @returns {Object} Formatted response
 */
const errorResponse = (message = "Error", statusCode = 500, errors = null) => {
  const response = {
    success: false,
    message,
  };

  if (errors) {
    response.errors = errors;
  }

  return { response, statusCode };
};

/**
 * Paginated response formatter
 * @param {Array} data - Response data
 * @param {Object} pagination - Pagination info
 * @param {string} message - Success message
 * @returns {Object} Formatted response
 */
const paginatedResponse = (data, pagination, message = "Success") => {
  return {
    response: {
      success: true,
      message,
      data,
      pagination: {
        total: pagination.total,
        page: pagination.page,
        limit: pagination.limit,
        pages: pagination.pages,
        hasNext: pagination.page < pagination.pages,
        hasPrev: pagination.page > 1,
      },
    },
    statusCode: 200,
  };
};

/**
 * Send formatted response
 * @param {Object} res - Express response object
 * @param {Object} responseData - Response data from formatter
 */
const sendResponse = (res, responseData) => {
  const { response, statusCode } = responseData;
  res.status(statusCode).json(response);
};

module.exports = {
  successResponse,
  errorResponse,
  paginatedResponse,
  sendResponse,
};
```

---

## 📊 Constants

### File: `constants.js`

Application-wide constants.

```javascript
/**
 * Application Constants
 */

// User roles
const USER_ROLES = {
  CUSTOMER: "customer",
  EMPLOYEE: "employee",
  ADMIN: "admin",
};

// Movie ratings
const MOVIE_RATINGS = {
  G: "G",
  PG: "PG",
  PG_13: "PG-13",
  R: "R",
  NC_17: "NC-17",
};

// Movie status
const MOVIE_STATUS = {
  COMING_SOON: "coming-soon",
  NOW_SHOWING: "now-showing",
  ENDED: "ended",
};

// Booking status
const BOOKING_STATUS = {
  PENDING: "pending",
  CONFIRMED: "confirmed",
  CANCELLED: "cancelled",
  EXPIRED: "expired",
};

// Payment methods
const PAYMENT_METHODS = {
  CASH: "cash",
  CREDIT_CARD: "credit-card",
  VNPAY: "vnpay",
  MOMO: "momo",
};

// Payment status
const PAYMENT_STATUS = {
  PENDING: "pending",
  PAID: "paid",
  FAILED: "failed",
  REFUNDED: "refunded",
};

// Theater room types
const ROOM_TYPES = {
  STANDARD_2D: "2D",
  STANDARD_3D: "3D",
  IMAX: "IMAX",
  VIP: "VIP",
};

// Seat types
const SEAT_TYPES = {
  STANDARD: "standard",
  VIP: "vip",
  COUPLE: "couple",
};

// Time constants (in minutes)
const TIME_CONSTANTS = {
  BOOKING_EXPIRY_MINUTES: 15,
  TOKEN_EXPIRY_MINUTES: 10,
  REFRESH_TOKEN_DAYS: 30,
};

// File upload constants
const UPLOAD_CONSTANTS = {
  MAX_FILE_SIZE: 10 * 1024 * 1024, // 10MB
  ALLOWED_IMAGE_TYPES: ["jpg", "jpeg", "png", "gif"],
  UPLOAD_PATHS: {
    MOVIES: "uploads/movies/",
    AVATARS: "uploads/avatars/",
    TEMP: "uploads/temp/",
  },
};

// Pagination defaults
const PAGINATION_DEFAULTS = {
  PAGE: 1,
  LIMIT: 10,
  MAX_LIMIT: 100,
};

module.exports = {
  USER_ROLES,
  MOVIE_RATINGS,
  MOVIE_STATUS,
  BOOKING_STATUS,
  PAYMENT_METHODS,
  PAYMENT_STATUS,
  ROOM_TYPES,
  SEAT_TYPES,
  TIME_CONSTANTS,
  UPLOAD_CONSTANTS,
  PAGINATION_DEFAULTS,
};
```

---

## 🧪 Testing Utilities

```javascript
// utils.test.js
const { isValidEmail, isValidUUID } = require("../utils/validators");
const { generateToken, verifyToken } = require("../utils/jwt");

describe("Validator Utils", () => {
  describe("isValidEmail", () => {
    it("should validate correct email", () => {
      expect(isValidEmail("test@example.com")).toBe(true);
    });

    it("should reject invalid email", () => {
      expect(isValidEmail("invalid-email")).toBe(false);
    });
  });

  describe("isValidUUID", () => {
    it("should validate correct UUID", () => {
      expect(isValidUUID("123e4567-e89b-12d3-a456-426614174000")).toBe(true);
    });

    it("should reject invalid UUID", () => {
      expect(isValidUUID("invalid-id")).toBe(false);
    });
  });
});

describe("JWT Utils", () => {
  const testPayload = { id: "123", role: "user" };

  it("should generate and verify token", () => {
    const token = generateToken(testPayload);
    const decoded = verifyToken(token);

    expect(decoded.id).toBe(testPayload.id);
    expect(decoded.role).toBe(testPayload.role);
  });

  it("should throw error for invalid token", () => {
    expect(() => {
      verifyToken("invalid-token");
    }).toThrow("Invalid or expired token");
  });
});
```

---

## 🔄 Best Practices

1. **Pure Functions**: Tạo pure functions không có side effects
2. **Error Handling**: Handle errors gracefully và throw meaningful messages
3. **Type Validation**: Validate input parameters
4. **Documentation**: Document tất cả parameters và return values
5. **Testing**: Write comprehensive tests cho tất cả utilities
6. **Performance**: Optimize functions cho performance
7. **Reusability**: Tạo generic functions có thể reuse
8. **Separation**: Tách riêng utilities theo chức năng
