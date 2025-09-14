require("dotenv").config();

const environment = {
  // Server Configuration
  PORT: process.env.PORT || 8080,
  NODE_ENV: process.env.NODE_ENV || "development",

  // API Base URLs
  API_BASE_URL: process.env.API_BASE_URL || "http://localhost:8080",
  API_AUTH_URL: process.env.API_AUTH_URL || "http://localhost:8080/api/auth",

  // Database Configuration
  DB_HOST: process.env.DB_HOST || "localhost",
  DB_PORT: process.env.DB_PORT || 1433,
  DB_NAME: process.env.DB_NAME || "cinechao_db",
  DB_USER: process.env.DB_USER || "sa",
  DB_PASSWORD: process.env.DB_PASSWORD || "12345",
  DB_DIALECT: process.env.DB_DIALECT || "mssql",

  // JWT Configuration
  JWT_SECRET:
    process.env.JWT_SECRET ||
    "your-super-secret-jwt-key-change-this-in-production",
  JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || "24h",
  JWT_REFRESH_EXPIRES_IN: process.env.JWT_REFRESH_EXPIRES_IN || "7d",

  // Email Configuration
  EMAIL_HOST: process.env.EMAIL_HOST || "smtp.gmail.com",
  EMAIL_PORT: process.env.EMAIL_PORT || 587,
  EMAIL_USER: process.env.EMAIL_USER || "cinechaoproject@gmail.com",
  EMAIL_PASS: process.env.EMAIL_PASSWORD || "your-app-password",
  EMAIL_FROM: process.env.EMAIL_FROM || "cinechaoproject@gmail.com",

  // Swagger Configuration
  SWAGGER_TITLE: process.env.SWAGGER_TITLE || "CineChao API",
  SWAGGER_DESCRIPTION:
    process.env.SWAGGER_DESCRIPTION ||
    "API documentation for CineChao movie theater system",
  SWAGGER_VERSION: process.env.SWAGGER_VERSION || "1.0.0",

  // Cloudinary Configuration
  CLOUDINARY_CLOUD_NAME: process.env.CLOUDINARY_CLOUD_NAME || "",
  CLOUDINARY_API_KEY: process.env.CLOUDINARY_API_KEY || "",
  CLOUDINARY_API_SECRET: process.env.CLOUDINARY_API_SECRET || "",
};

module.exports = environment;
