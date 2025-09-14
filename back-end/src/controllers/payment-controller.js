// src/controllers/payment-controller.js (ĐÃ SỬA VÀ HOÀN THIỆN)
const paymentService = require("../services/payment-service");
const querystring = require("qs"); // Import thư viện qs
const { vnpayConfig, momoConfig } = require("../config/payment"); // Import config
const { createSecureHash, sortObject } = require("../utils/vnpay-utils"); // Import utils
const { VNPay, ignoreLogger } = require("vnpay");
const jwt = require("jsonwebtoken"); // Thêm ở đầu file nếu chưa có

/**
 * Controller để tạo URL thanh toán VNPay
 */
const createVnpayPayment = async (req, res, next) => {
  try {
    const { invoiceId, locale } = req.body;

    let ipAddr = req.headers["x-forwarded-for"] || req.socket.remoteAddress;
    if (ipAddr === "::1") {
      ipAddr = "127.0.0.1"; // Sử dụng địa chỉ IPv4 loopback
      // Hoặc một địa chỉ IP public giả để test, ví dụ: '118.69.24.18'
    }

    const paymentUrl = await paymentService.createVnpayPaymentUrl(
      invoiceId,
      ipAddr,
      locale
    );

    res.status(200).json({
      success: true,
      message: "Tạo link thanh toán VNPay thành công.",
      data: {
        paymentUrl: paymentUrl,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Controller để xử lý khi VNPay gọi IPN
 */
const processVnpayIpn = async (req, res, next) => {
  try {
    const result = await paymentService.processVnpayIpn(req.query);
    res.status(200).json(result);
  } catch (error) {
    console.error("IPN handling error:", error);
    res.status(200).json({ RspCode: "99", Message: "Unknown error" });
  }
};

// Khởi tạo VNPay instance (dùng lại nếu đã có ở service, hoặc import từ service nếu cần)
const vnpay = new VNPay({
  tmnCode: vnpayConfig.tmnCode,
  secureSecret: vnpayConfig.secretKey,
  vnpayHost: vnpayConfig.vnpUrl.startsWith("https://sandbox")
    ? "https://sandbox.vnpayment.vn"
    : "https://vnpayment.vn",
  testMode: vnpayConfig.vnpUrl.startsWith("https://sandbox"),
  hashAlgorithm: "SHA512",
  enableLog: true,
  loggerFn: ignoreLogger,
  endpoints: {
    paymentEndpoint: "paymentv2/vpcpay.html",
    queryDrRefundEndpoint: "merchant_webapi/api/transaction",
    getBankListEndpoint: "qrpayauth/api/merchant/get_bank_list",
  },
});

/**
 * Controller để xử lý khi khách hàng được chuyển hướng về
 */
const handleVnpayReturn = (req, res, next) => {
  try {
    const vnpayParams = { ...req.query };
    const verify = vnpay.verifyReturnUrl(vnpayParams);
    const clientReturnUrl = vnpayConfig.clientUrl + "/payment-result";
    // Lấy role từ JWT
    let token =
      req.cookies?.accessToken ||
      req.headers["authorization"]?.replace("Bearer ", "");
    let role = "member";
    if (token) {
      try {
        const decoded = jwt.decode(token);
        if (decoded && decoded.role) {
          role = decoded.role;
        }
      } catch {}
    }
    // Lấy invoice_id từ vnp_TxnRef
    const vnp_TxnRef = vnpayParams["vnp_TxnRef"] || "";
    const invoice_id = vnp_TxnRef.substring(0, vnp_TxnRef.lastIndexOf("-"));
    if (verify.isSuccess) {
      const rspCode = vnpayParams["vnp_ResponseCode"];
      const message =
        rspCode === "00" ? "Giao dịch thành công" : "Giao dịch thất bại";
      const query = querystring.stringify({
        success: rspCode === "00",
        invoice_id,
        role,
        message,
      });
      res.redirect(`${clientReturnUrl}?${query}`);
    } else {
      const query = querystring.stringify({
        success: false,
        invoice_id,
        role,
        message: verify.message || "Chữ ký không hợp lệ",
      });
      res.redirect(`${clientReturnUrl}?${query}`);
    }
  } catch (error) {
    next(error);
  }
};

/**
 * Controller để tạo URL thanh toán MoMo
 */
const createMomoPayment = async (req, res, next) => {
  try {
    const { invoiceId, locale } = req.body;

    const paymentUrl = await paymentService.createMomoPaymentUrl(
      invoiceId,
      locale
    );

    res.status(200).json({
      success: true,
      message: "Tạo link thanh toán MoMo thành công.",
      data: {
        paymentUrl: paymentUrl,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Controller để xử lý khi MoMo gọi IPN (Webhook)
 */
const processMomoIpn = async (req, res, next) => {
  try {
    // MoMo thường gửi dữ liệu IPN qua body dạng JSON
    const result = await paymentService.processMomoIpn(req.body);
    // MoMo mong muốn nhận được một JSON response với status và message
    res.status(result.status).json({ message: result.message });
  } catch (error) {
    console.error("MoMo IPN handling error:", error);
    // Trong trường hợp lỗi không mong muốn, vẫn trả về status 500
    res.status(500).json({ message: "Unknown error" });
  }
};

/**
 * Controller để xử lý khi khách hàng được chuyển hướng về từ MoMo
 */
const handleMomoReturn = (req, res, next) => {
  try {
    // MoMo thường chuyển hướng kèm query params
    const result = paymentService.handleMomoReturn(req.query);
    res.redirect(result.redirectUrl);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createVnpayPayment,
  processVnpayIpn,
  handleVnpayReturn,
  createMomoPayment,
  processMomoIpn,
  handleMomoReturn,
};
