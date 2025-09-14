// src/config/database.js

const { Sequelize } = require("sequelize");
require("dotenv").config();

// Đọc config từ config.json làm fallback
const configJson = require("./config.json");

const dbConfig = {
  development: {
    username: process.env.DB_USERNAME || configJson.development.username,
    password: process.env.DB_PASSWORD || configJson.development.password,
    database: process.env.DB_NAME || configJson.development.database,
    host: process.env.DB_HOST || configJson.development.host,
    port: parseInt(process.env.DB_PORT || '1433', 10), // ĐÃ SỬA: Ép kiểu port sang số
    dialect: process.env.DB_DIALECT || configJson.development.dialect,
    dialectOptions: {
      encrypt: true,
      trustServerCertificate: true,
      requestTimeout: 120000,
      connectionTimeout: 120000,
      options: { // ĐÃ SỬA: Bỏ các tùy chọn gây lỗi 'useColumnNames', 'multipleActiveResultSets'
        useUTC: true,
        enableArithAbort: true,
        requestTimeout: 120000,
        connectionTimeout: 120000,
        cancelTimeout: 10000,
        packetSize: 4096,
        connectRetryInterval: 1000,
        connectRetryCount: 10,
      },
    },
    pool: {
      max: 10,
      min: 0,
      acquire: 120000,
      idle: 10000,
    },
    logging: process.env.NODE_ENV === "development" ? console.log : false,
    retry: {
      max: 5,
      timeout: 30000,
    },
  },
  test: {
    username: process.env.DB_USERNAME || configJson.test.username,
    password: process.env.DB_PASSWORD || configJson.test.password,
    database: process.env.DB_NAME || configJson.test.database,
    host: process.env.DB_HOST || configJson.test.host,
    port: parseInt(process.env.DB_PORT || '1433', 10), // ĐÃ SỬA: Ép kiểu port sang số
    dialect: process.env.DB_DIALECT || configJson.test.dialect,
    dialectOptions: {
      encrypt: true,
      trustServerCertificate: true,
      requestTimeout: 120000,
      connectionTimeout: 120000,
      options: {
        useUTC: true,
        enableArithAbort: true,
        requestTimeout: 120000,
        connectionTimeout: 120000,
      },
    },
    pool: {
      max: 5,
      min: 0,
      acquire: 120000,
      idle: 10000,
    },
    logging: false,
    retry: {
      max: 5,
      timeout: 30000,
    },
  },
  production: {
    username: process.env.DB_USERNAME || configJson.production.username,
    password: process.env.DB_PASSWORD || configJson.production.password,
    database: process.env.DB_NAME || configJson.production.database,
    host: process.env.DB_HOST || configJson.production.host,
    port: parseInt(process.env.DB_PORT || '1433', 10), // ĐÃ SỬA: Ép kiểu port sang số
    dialect: process.env.DB_DIALECT || configJson.production.dialect,
    dialectOptions: {
      encrypt: true,
      trustServerCertificate: true,
      requestTimeout: 120000,
      connectionTimeout: 120000,
      options: {
        useUTC: true,
        enableArithAbort: true,
        requestTimeout: 120000,
        connectionTimeout: 120000,
        cancelTimeout: 10000,
        packetSize: 4096,
        connectRetryInterval: 1000,
        connectRetryCount: 10,
      },
    },
    pool: {
      max: 20,
      min: 0,
      acquire: 120000,
      idle: 10000,
    },
    logging: false,
    retry: {
      max: 5,
      timeout: 30000,
    },
  },
};

const env = process.env.NODE_ENV || "development";
const config = dbConfig[env];

// Kiểm tra cấu hình bắt buộc
if (!config.database || !config.username || !config.host) {
  console.error(
    "❌ Database configuration is incomplete. Check your .env file or config.json."
  );
  console.error("Required: DB_NAME, DB_USERNAME, DB_HOST");
  process.exit(1);
}

let sequelize;
try {
  sequelize = new Sequelize(config.database, config.username, config.password, {
    host: config.host,
    port: config.port,
    dialect: config.dialect,
    dialectOptions: config.dialectOptions,
    pool: config.pool,
    logging: config.logging,
    retry: config.retry,
  });
} catch (error) {
  console.error("❌ Failed to create Sequelize instance:", error);
  process.exit(1);
}

/**
 * Hàm để kiểm tra kết nối đến database với retry
 */
const connectDB = async (retries = 5) => {
  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      console.log(
        `🔄 Attempting to connect to database... (Attempt ${attempt}/${retries})`
      );
      console.log(`📍 Host: ${config.host}:${config.port}`);
      console.log(`📊 Database: ${config.database}`);
      console.log(`👤 Username: ${config.username}`);
      console.log(`🔧 Environment: ${env}`);
      console.log(
        `📝 Config source: ${process.env.DB_HOST ? ".env" : "config.json"}`
      );
      console.log(`⏱️ Timeout: ${config.dialectOptions.requestTimeout}ms`);

      await sequelize.authenticate();
      console.log("✅ SQL Server connected successfully!");

      return;
    } catch (error) {
      console.error(`❌ Attempt ${attempt} failed:`, error.message);
      console.error("🔍 Error details:", {
        code: error.parent?.code,
        number: error.parent?.number,
        state: error.parent?.state,
      });

      if (attempt === retries) {
        console.error("❌ All connection attempts failed!");
        console.error("💡 Suggestions:");
        console.error("  1. Check AWS RDS Security Group allows your IP");
        console.error("  2. Check RDS instance is running");
        console.error("  3. Check network connectivity");
        console.error("  4. Try from a different network");
        throw error;
      }

      const waitTime = attempt * 5; // Tăng thời gian chờ theo từng lần thử
      console.log(`⏳ Waiting ${waitTime} seconds before retry...`);
      await new Promise((resolve) => setTimeout(resolve, waitTime * 1000));
    }
  }
};

// SỬA ĐỔI EXPORT: Export cả dbConfig và sequelize instance
module.exports = {
  dbConfig, // THÊM: Export đối tượng cấu hình đầy đủ
  sequelize,
  connectDB,
};