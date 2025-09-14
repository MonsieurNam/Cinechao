// src/config/payment.js

require("dotenv").config(); // Đảm bảo các biến môi trường được tải

/**
 * VNPay Configuration
 * Lấy các thông tin cấu hình từ file .env
 */
const vnpayConfig = {
  tmnCode: process.env.VNPAY_TMN_CODE,
  secretKey: process.env.VNPAY_SECRET_KEY,
  vnpUrl:
    process.env.VNPAY_URL ||
    "https://sandbox.vnpayment.vn/paymentv2/vpcpay.html",
  apiUrl: process.env.API_URL,
  clientUrl: process.env.CLIENT_URL,
  returnUrl:
    process.env.VNPAY_RETURN_URL ||
    `${process.env.API_URL}/api/payments/vnpay/return`,
  ipnUrl:
    process.env.VNPAY_IPN_URL ||
    `${process.env.API_URL}/api/payments/vnpay/ipn`,
};

/**
 * MoMo Configuration
 * Lấy các thông tin cấu hình từ file .env
 */
const momoConfig = {
  partnerCode: process.env.MOMO_PARTNER_CODE,
  accessKey: process.env.MOMO_ACCESS_KEY,
  secretKey: process.env.MOMO_SECRET_KEY,
  apiUrl: process.env.MOMO_API_URL, // Endpoint của MoMo API
  // Các URL callback sẽ được xây dựng dựa trên API_URL và CLIENT_URL
  redirectUrl:
    process.env.MOMO_REDIRECT_URL ||
    `${process.env.API_URL}/api/payments/momo/return`,
  ipnUrl:
    process.env.MOMO_IPN_URL || `${process.env.API_URL}/api/payments/momo/ipn`,
};

/**
 * Hàm kiểm tra xem cấu hình VNPay và các URL liên quan đã đầy đủ chưa
 */
const validateVnpayConfig = () => {
  // Thêm apiUrl và clientUrl vào danh sách bắt buộc
  const requiredKeys = ["tmnCode", "secretKey", "apiUrl", "clientUrl"];
  const missingKeys = [];

  requiredKeys.forEach((key) => {
    if (!vnpayConfig[key]) {
      // Tạo tên biến môi trường tương ứng
      const envVar = `VNPAY_${key
        .replace("Url", "_URL")
        .replace("Url", "_URL")
        .toUpperCase()}`;
      missingKeys.push(envVar);
    }
  });

  if (missingKeys.length > 0) {
    console.warn(
      `⚠️  Cấu hình thanh toán chưa đầy đủ. Vui lòng kiểm tra các biến môi trường sau trong file .env: ${missingKeys.join(
        ", "
      )}`
    );
    return false;
  }

  console.log("✅ Cấu hình thanh toán VNPay đã sẵn sàng.");
  return true;
};

/**
 * Hàm kiểm tra xem cấu hình MoMo đã đầy đủ chưa
 */
const validateMomoConfig = () => {
  const requiredKeys = ["partnerCode", "accessKey", "secretKey", "apiUrl"];
  const missingKeys = [];

  requiredKeys.forEach((key) => {
    if (!momoConfig[key]) {
      const envVar = `MOMO_${key
        .replace("Url", "_URL")
        .replace("Url", "_URL")
        .toUpperCase()}`;
      missingKeys.push(envVar);
    }
  });

  // Các URL callback của MoMo cũng phụ thuộc vào API_URL và CLIENT_URL chung
  if (!process.env.API_URL || !process.env.CLIENT_URL) {
    if (!process.env.API_URL) missingKeys.push("API_URL");
    if (!process.env.CLIENT_URL) missingKeys.push("CLIENT_URL");
  }

  if (missingKeys.length > 0) {
    console.warn(
      `⚠️  Cấu hình thanh toán MoMo chưa đầy đủ. Vui lòng kiểm tra các biến môi trường sau trong file .env: ${missingKeys.join(
        ", "
      )}`
    );
    return false;
  }

  // Gán lại các URL callback dựa trên API_URL và CLIENT_URL chung nếu chưa được override trong .env
  if (!process.env.MOMO_REDIRECT_URL && process.env.API_URL) {
    momoConfig.redirectUrl = `${process.env.API_URL}/api/payments/momo/return`;
  }
  if (!process.env.MOMO_IPN_URL && process.env.API_URL) {
    momoConfig.ipnUrl = `${process.env.API_URL}/api/payments/momo/ipn`;
  }

  console.log("✅ Cấu hình thanh toán MoMo đã sẵn sàng.");
  return true;
};

// Chạy kiểm tra ngay khi khởi động
validateVnpayConfig();
validateMomoConfig();

module.exports = {
  vnpayConfig,
  momoConfig,
};
