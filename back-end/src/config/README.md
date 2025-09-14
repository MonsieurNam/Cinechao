# 🔧 Configuration

Thư mục này chứa tất cả các file cấu hình cho ứng dụng CineChao Backend.

## 📁 Cấu trúc thư mục

```
src/config/
├── README.md          # Tài liệu này
├── index.js           # Entry point cho tất cả configurations
├── database.js        # Cấu hình SQL Server database
├── cloudinary.js      # Cấu hình Cloudinary cho upload ảnh
├── swagger.js         # Cấu hình API documentation
└── payment.js         # Cấu hình các payment gateways
```

## 🎯 Nguyên tắc sử dụng

### 1. **Template cơ bản cho configuration file:**

```javascript
// Validate required environment variables
const requiredEnvVars = ["ENV_VAR_1", "ENV_VAR_2"];
requiredEnvVars.forEach((envVar) => {
  if (!process.env[envVar]) {
    throw new Error(`Required environment variable ${envVar} is not set`);
  }
});

// Export configuration object
module.exports = {
  option1: process.env.OPTION_1 || "default_value",
  option2: parseInt(process.env.OPTION_2) || 3000,
  option3: process.env.OPTION_3 === "true",
};
```

---

## 🗄️ Database Configuration

### File: `database.js`

Cấu hình kết nối SQL Server sử dụng Sequelize ORM.

```javascript
const { Sequelize } = require("sequelize");

/**
 * SQL Server Database Configuration
 */
const dbConfig = {
  development: {
    username: process.env.DB_USERNAME || "sa",
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME || "cinechao_db",
    host: process.env.DB_HOST || "localhost",
    port: parseInt(process.env.DB_PORT) || 1433,
    dialect: "mssql",
    dialectOptions: {
      encrypt: true, // Use this if you're on Windows Azure
      trustServerCertificate: true, // For local development
    },
    pool: {
      max: 10,
      min: 0,
      acquire: 30000,
      idle: 10000,
    },
    logging: process.env.NODE_ENV === "development" ? console.log : false,
  },
  // ... test và production configs
};

// Create Sequelize instance
const sequelize = new Sequelize(
  dbConfig[process.env.NODE_ENV || "development"]
);

/**
 * Connect to SQL Server database
 */
const connectDB = async () => {
  try {
    console.log("🔌 Connecting to SQL Server...");

    // Test the connection
    await sequelize.authenticate();
    console.log(`✅ SQL Server connected successfully!`);

    // Sync models in development
    if (process.env.NODE_ENV === "development") {
      await sequelize.sync({ alter: true });
      console.log("🔄 Database synchronized successfully");
    }

    // Handle connection events
    sequelize.connectionManager.pool.on("connection", (connection) => {
      console.log("🔗 New database connection established");
    });

    sequelize.connectionManager.pool.on("error", (err) => {
      console.error("❌ Database pool error:", err);
    });

    // Graceful shutdown
    process.on("SIGINT", async () => {
      await sequelize.close();
      console.log("📦 SQL Server connection closed through app termination");
      process.exit(0);
    });

    return sequelize;
  } catch (error) {
    console.error("❌ Database connection failed:", error.message);

    // Retry connection after 5 seconds in development
    if (process.env.NODE_ENV === "development") {
      console.log("🔄 Retrying database connection in 5 seconds...");
      setTimeout(connectDB, 5000);
    } else {
      process.exit(1);
    }
  }
};

/**
 * Check database health
 */
const checkDBHealth = async () => {
  try {
    await sequelize.authenticate();
    return {
      status: "connected",
      database: dbConfig.database,
      host: dbConfig.host,
      port: dbConfig.port,
      dialect: dbConfig.dialect,
    };
  } catch (error) {
    return {
      status: "disconnected",
      error: error.message,
    };
  }
};

module.exports = {
  sequelize,
  connectDB,
  checkDBHealth,
  dbConfig,
};
```

### Environment Variables cần thiết:

```env
# SQL Server Configuration
DB_HOST=localhost
DB_PORT=1433
DB_NAME=cinechao_db
DB_USERNAME=sa
DB_PASSWORD=YourStrongPassword123!
DB_DIALECT=mssql

# Alternative: Connection String
DATABASE_URL=mssql://username:password@localhost:1433/cinechao_db
```

### Sequelize CLI Configuration:

Tạo file `.sequelizerc` ở root directory:

```javascript
const path = require("path");

module.exports = {
  config: path.resolve("src/config", "database.js"),
  "models-path": path.resolve("src/models"),
  "seeders-path": path.resolve("src/seeders"),
  "migrations-path": path.resolve("src/migrations"),
};
```

---

## ☁️ Cloudinary Configuration

### File: `cloudinary.js`

Cấu hình Cloudinary cho việc upload và quản lý hình ảnh.

```javascript
const cloudinary = require("cloudinary").v2;
const { CloudinaryStorage } = require("multer-storage-cloudinary");

/**
 * Validate Cloudinary environment variables
 */
const requiredCloudinaryVars = [
  "CLOUDINARY_CLOUD_NAME",
  "CLOUDINARY_API_KEY",
  "CLOUDINARY_API_SECRET",
];

const isCloudinaryConfigured = requiredCloudinaryVars.every(
  (envVar) => process.env[envVar]
);

// Configure cloudinary if credentials are provided
if (isCloudinaryConfigured) {
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
    secure: true,
  });

  console.log("✅ Cloudinary configured successfully");
} else {
  console.log("⚠️ Cloudinary not configured - using local file storage");
}

// Storage configuration for movie posters
const movieStorage = new CloudinaryStorage({
  cloudinary: cloudinary,
  params: {
    folder: "cinechao/movies",
    allowed_formats: ["jpg", "jpeg", "png", "gif"],
    transformation: [
      { width: 500, height: 750, crop: "fill" }, // Poster size
      { quality: "auto" },
      { fetch_format: "auto" },
    ],
  },
});

// Storage configuration for user avatars
const avatarStorage = new CloudinaryStorage({
  cloudinary: cloudinary,
  params: {
    folder: "cinechao/avatars",
    allowed_formats: ["jpg", "jpeg", "png"],
    transformation: [
      { width: 200, height: 200, crop: "fill", gravity: "face" },
      { quality: "auto" },
      { fetch_format: "auto" },
    ],
  },
});

/**
 * Upload image to Cloudinary
 */
const uploadImage = async (buffer, options = {}) => {
  if (!isCloudinaryConfigured) {
    throw new Error("Cloudinary is not configured");
  }

  return new Promise((resolve, reject) => {
    cloudinary.uploader
      .upload_stream(
        {
          resource_type: "image",
          folder: options.folder || "cinechao/uploads",
          transformation: options.transformation || [],
          ...options,
        },
        (error, result) => {
          if (error) {
            reject(error);
          } else {
            resolve(result);
          }
        }
      )
      .end(buffer);
  });
};

/**
 * Delete image from Cloudinary
 */
const deleteImage = async (publicId) => {
  if (!isCloudinaryConfigured) {
    throw new Error("Cloudinary is not configured");
  }

  try {
    const result = await cloudinary.uploader.destroy(publicId);
    return result;
  } catch (error) {
    console.error("❌ Error deleting image from Cloudinary:", error);
    throw error;
  }
};

/**
 * Get optimized image URL
 */
const getOptimizedImageUrl = (publicId, options = {}) => {
  if (!publicId) return null;

  return cloudinary.url(publicId, {
    fetch_format: "auto",
    quality: "auto",
    ...options,
  });
};

module.exports = {
  cloudinary,
  movieStorage,
  avatarStorage,
  uploadImage,
  deleteImage,
  getOptimizedImageUrl,
  isCloudinaryConfigured,
};
```

---

## 📖 Swagger Configuration

### File: `swagger.js`

Cấu hình API documentation với Swagger.

```javascript
const swaggerJsdoc = require("swagger-jsdoc");
const swaggerUi = require("swagger-ui-express");

/**
 * Swagger configuration
 */
const swaggerOptions = {
  definition: {
    openapi: "3.0.0",
    info: {
      title: "CineChao API",
      version: "1.0.0",
      description: `
        🎬 CineChao Cinema Management System API
        
        Hệ thống quản lý rạp chiếu phim với đầy đủ tính năng:
        - Quản lý phim, rạp, suất chiếu
        - Đặt vé online và thanh toán
        - Quản lý người dùng và đánh giá
        - Upload hình ảnh và thông báo email
      `,
      contact: {
        name: "FE Team 5",
        email: "team5@cinechao.com",
      },
      license: {
        name: "MIT",
        url: "https://opensource.org/licenses/MIT",
      },
    },
    servers: [
      {
        url:
          process.env.NODE_ENV === "production"
            ? "https://api.cinechao.com"
            : `http://localhost:${process.env.PORT || 5000}`,
        description:
          process.env.NODE_ENV === "production"
            ? "Production server"
            : "Development server",
      },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: "http",
          scheme: "bearer",
          bearerFormat: "JWT",
        },
      },
      schemas: {
        User: {
          type: "object",
          properties: {
            id: { type: "string", format: "uuid" },
            name: { type: "string", example: "John Doe" },
            email: {
              type: "string",
              format: "email",
              example: "john@example.com",
            },
            role: { type: "string", enum: ["customer", "employee", "admin"] },
            phone: { type: "string", example: "0123456789" },
            avatar: { type: "string", format: "url" },
            isActive: { type: "boolean", default: true },
            createdAt: { type: "string", format: "date-time" },
            updatedAt: { type: "string", format: "date-time" },
          },
        },
        Movie: {
          type: "object",
          properties: {
            id: { type: "string", format: "uuid" },
            title: { type: "string", example: "Avengers: Endgame" },
            description: { type: "string" },
            duration: { type: "number", example: 181 },
            genre: { type: "array", items: { type: "string" } },
            director: { type: "string", example: "Anthony Russo" },
            cast: { type: "array", items: { type: "string" } },
            releaseDate: { type: "string", format: "date" },
            rating: {
              type: "string",
              enum: ["G", "PG", "PG-13", "R", "NC-17"],
            },
            poster: {
              type: "object",
              properties: {
                public_id: { type: "string" },
                url: { type: "string", format: "url" },
              },
            },
            status: {
              type: "string",
              enum: ["coming-soon", "now-showing", "ended"],
            },
            averageRating: { type: "number", minimum: 0, maximum: 5 },
            totalReviews: { type: "number", minimum: 0 },
          },
        },
        // ... other schemas
      },
    },
    security: [
      {
        bearerAuth: [],
      },
    ],
  },
  apis: [
    "./src/routes/*.js", // Paths to files containing OpenAPI definitions
    "./src/controllers/*.js",
  ],
};

// Generate OpenAPI specification
const specs = swaggerJsdoc(swaggerOptions);

// Swagger UI options
const swaggerUiOptions = {
  customCss: `
    .swagger-ui .topbar { display: none }
    .swagger-ui .info .title { color: #f97316 }
  `,
  customSiteTitle: "CineChao API Documentation",
  customfavIcon: "/favicon.ico",
};

/**
 * Setup Swagger documentation
 */
const setupSwagger = (app) => {
  // Serve API documentation
  app.use(
    "/api-docs",
    swaggerUi.serve,
    swaggerUi.setup(specs, swaggerUiOptions)
  );

  // Serve raw JSON specification
  app.get("/api-docs.json", (req, res) => {
    res.setHeader("Content-Type", "application/json");
    res.send(specs);
  });

  console.log(
    `📖 API Documentation available at: http://localhost:${process.env.PORT || 5000}/api-docs`
  );
};

module.exports = {
  setupSwagger,
  specs,
  swaggerOptions,
};
```

---

## 💳 Payment Configuration

### File: `payment.js`

Cấu hình các payment gateways (VNPay, Stripe, MoMo).

```javascript
/**
 * VNPay Configuration
 */
const vnpayConfig = {
  tmnCode: process.env.VNPAY_TMN_CODE,
  secretKey: process.env.VNPAY_SECRET_KEY,
  vnpUrl:
    process.env.VNPAY_URL ||
    "https://sandbox.vnpayment.vn/paymentv2/vpcpay.html",
  returnUrl:
    process.env.VNPAY_RETURN_URL ||
    `${process.env.CLIENT_URL}/payment/vnpay/return`,
  ipnUrl:
    process.env.VNPAY_IPN_URL || `${process.env.API_URL}/api/payment/vnpay/ipn`,
  version: "2.1.0",
  command: "pay",
  orderType: "other",
};

/**
 * Stripe Configuration
 */
const stripeConfig = {
  secretKey: process.env.STRIPE_SECRET_KEY,
  publishableKey: process.env.STRIPE_PUBLISHABLE_KEY,
  webhookSecret: process.env.STRIPE_WEBHOOK_SECRET,
  currency: "vnd",
  successUrl: `${process.env.CLIENT_URL}/payment/success`,
  cancelUrl: `${process.env.CLIENT_URL}/payment/cancel`,
};

/**
 * MoMo Configuration
 */
const momoConfig = {
  partnerCode: process.env.MOMO_PARTNER_CODE,
  accessKey: process.env.MOMO_ACCESS_KEY,
  secretKey: process.env.MOMO_SECRET_KEY,
  endpoint:
    process.env.MOMO_ENDPOINT ||
    "https://test-payment.momo.vn/v2/gateway/api/create",
  redirectUrl: `${process.env.CLIENT_URL}/payment/momo/return`,
  ipnUrl: `${process.env.API_URL}/api/payment/momo/ipn`,
};

/**
 * Validate payment configuration
 */
const validatePaymentConfig = () => {
  const errors = [];

  // Check VNPay
  if (!vnpayConfig.tmnCode || !vnpayConfig.secretKey) {
    errors.push("VNPay configuration incomplete");
  }

  // Check Stripe
  if (!stripeConfig.secretKey || !stripeConfig.publishableKey) {
    errors.push("Stripe configuration incomplete");
  }

  // Check MoMo
  if (
    !momoConfig.partnerCode ||
    !momoConfig.accessKey ||
    !momoConfig.secretKey
  ) {
    errors.push("MoMo configuration incomplete");
  }

  if (errors.length > 0) {
    console.warn(
      "⚠️ Payment gateways not fully configured:",
      errors.join(", ")
    );
  } else {
    console.log("✅ All payment gateways configured");
  }

  return errors.length === 0;
};

/**
 * Get available payment methods
 */
const getAvailablePaymentMethods = () => {
  const methods = ["cash"]; // Cash is always available

  if (vnpayConfig.tmnCode && vnpayConfig.secretKey) {
    methods.push("vnpay");
  }

  if (stripeConfig.secretKey) {
    methods.push("credit-card");
  }

  if (momoConfig.partnerCode && momoConfig.accessKey) {
    methods.push("momo");
  }

  return methods;
};

module.exports = {
  vnpayConfig,
  stripeConfig,
  momoConfig,
  validatePaymentConfig,
  getAvailablePaymentMethods,
};
```

---

## 🚀 Central Configuration

### File: `index.js`

Entry point tập trung tất cả configurations.

```javascript
/**
 * Central Configuration Manager
 * Tập trung tất cả configurations và khởi tạo chúng
 */

const database = require("./database");
const cloudinary = require("./cloudinary");
const swagger = require("./swagger");
const payment = require("./payment");

/**
 * Initialize all configurations
 */
const initializeConfig = async (app) => {
  try {
    console.log("🔧 Initializing configurations...");

    // Database connection
    await database.connectDB();

    // Setup API documentation
    swagger.setupSwagger(app);

    // Validate payment gateways
    payment.validatePaymentConfig();

    console.log("✅ All configurations initialized successfully");
  } catch (error) {
    console.error("❌ Configuration initialization failed:", error);
    process.exit(1);
  }
};

/**
 * Validate required environment variables
 */
const validateEnvironment = () => {
  const requiredVars = [
    "NODE_ENV",
    "PORT",
    "DB_HOST",
    "DB_USERNAME",
    "DB_PASSWORD",
    "DB_NAME",
    "JWT_SECRET",
    "CLIENT_URL",
  ];

  const missingVars = requiredVars.filter((envVar) => !process.env[envVar]);

  if (missingVars.length > 0) {
    console.error(
      "❌ Missing required environment variables:",
      missingVars.join(", ")
    );
    process.exit(1);
  }

  console.log("✅ Environment variables validated");
};

/**
 * Get application configuration summary
 */
const getAppConfig = () => {
  return {
    env: process.env.NODE_ENV || "development",
    port: parseInt(process.env.PORT) || 5000,
    clientUrl: process.env.CLIENT_URL,
    apiUrl:
      process.env.API_URL || `http://localhost:${process.env.PORT || 5000}`,
    jwtSecret: process.env.JWT_SECRET,
    jwtExpire: process.env.JWT_EXPIRE || "7d",
    database: database.dbConfig,
    cloudinary: {
      configured: cloudinary.isCloudinaryConfigured,
    },
    payment: {
      availableMethods: payment.getAvailablePaymentMethods(),
    },
  };
};

module.exports = {
  initializeConfig,
  validateEnvironment,
  getAppConfig,
  database,
  cloudinary,
  swagger,
  payment,
};
```

---

## 🔧 Sử dụng trong ứng dụng

### Trong `server.js`:

```javascript
const express = require("express");
const config = require("./src/config");

const app = express();

// Initialize configurations
config.initializeConfig(app);

// Start server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});
```

### Trong controllers:

```javascript
const { cloudinary } = require("../config");
const { payment } = require("../config");

// Use cloudinary for image upload
const uploadResult = await cloudinary.uploadImage(buffer, {
  folder: "cinechao/movies",
});

// Use payment gateway
const vnpayUrl = payment.vnpayConfig.vnpUrl;
```

---

## 🧪 Testing Configuration

```javascript
// config.test.js
describe("Configuration", () => {
  describe("Database Config", () => {
    it("should have valid SQL Server configuration", () => {
      expect(process.env.DB_HOST).toBeDefined();
      expect(process.env.DB_USERNAME).toBeDefined();
      expect(process.env.DB_PASSWORD).toBeDefined();
      expect(process.env.DB_NAME).toBeDefined();
    });
  });

  describe("Environment Validation", () => {
    it("should validate required environment variables", () => {
      const originalEnv = process.env.JWT_SECRET;
      delete process.env.JWT_SECRET;

      expect(() => {
        require("../config").validateEnvironment();
      }).toThrow();

      process.env.JWT_SECRET = originalEnv;
    });
  });
});
```

---

## 📝 Notes

- **Environment Variables**: Luôn validate các biến môi trường cần thiết
- **Graceful Shutdown**: Implement proper cleanup khi app shutdown
- **Error Handling**: Handle lỗi kết nối database gracefully
- **Security**: Không hardcode sensitive data trong code
- **Documentation**: Luôn document configuration options và examples
