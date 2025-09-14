// src/services/payment-service.js
const moment = require("moment-timezone");
const { vnpayConfig, momoConfig } = require("../config/payment");
// const { createSecureHash, sortObject, buildQueryString } = require('../utils/vnpay-utils');
const { Invoice } = require("../models");
const querystring = require("qs");
const crypto = require("crypto");
const axios = require("axios"); // Sử dụng axios để gọi API MoMo dễ hơn

const { createMomoSignature } = require("../utils/momo-utils"); // Import MoMo utils
const { createSecureHash, sortObject } = require("../utils/vnpay-utils"); // Sử dụng utils chuẩn
const { VNPay, ignoreLogger } = require("vnpay");

const USD_TO_VND_RATE = 25000;

// Khởi tạo VNPay instance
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

const createVnpayPaymentUrl = async (invoiceId, ipAddr, locale) => {
  const invoice = await Invoice.findByPk(invoiceId);
  if (!invoice) {
    const error = new Error("Không tìm thấy hóa đơn.");
    error.statusCode = 404;
    throw error;
  }
  const amountUSD = Number(invoice.TOTAL_AMOUNT);
  const amountVND = Math.round(amountUSD * USD_TO_VND_RATE);
  const vnp_TxnRef = `${invoiceId}-${Date.now()}`;
  const vnp_OrderInfo = `Thanh toan hoa don ${invoiceId}`.replace(
    /[^a-zA-Z0-9 \-]/g,
    ""
  );
  const paymentUrl = vnpay.buildPaymentUrl({
    vnp_Amount: amountVND,
    vnp_IpAddr: ipAddr,
    vnp_ReturnUrl: vnpayConfig.returnUrl,
    vnp_TxnRef,
    vnp_OrderInfo,
    vnp_OrderType: "other",
    vnp_Locale: locale || "vn",
    vnp_CurrCode: "VND",
    vnp_CreateDate: moment().tz("Asia/Ho_Chi_Minh").format("YYYYMMDDHHmmss"),
  });

  // Lưu URL thanh toán vào database
  invoice.PAYMENT_URL = paymentUrl;
  await invoice.save();

  return paymentUrl;
};

const processVnpayIpn = async (vnpayParams) => {
  // Xác thực IPN bằng thư viện
  const verify = vnpay.verifyReturnUrl(vnpayParams);
  if (!verify.isSuccess) {
    return { RspCode: "97", Message: "Invalid Checksum" };
  }
  const orderId = vnpayParams["vnp_TxnRef"].split("-")[0];
  const rspCode = vnpayParams["vnp_ResponseCode"];
  try {
    const invoice = await Invoice.findByPk(orderId);
    if (!invoice) {
      return { RspCode: "01", Message: "Order not found" };
    }
    if (invoice.paymentStatus === "paid") {
      return { RspCode: "02", Message: "Order already confirmed" };
    }
    if (rspCode === "00") {
      invoice.paymentStatus = "paid";
      invoice.paymentTransactionId = vnpayParams["vnp_TransactionNo"];
      await invoice.save();
      return { RspCode: "00", Message: "Confirm Success" };
    } else {
      invoice.paymentStatus = "failed";
      await invoice.save();
      return { RspCode: "00", Message: "Confirm Success" };
    }
  } catch (error) {
    return { RspCode: "99", Message: "Unknown error" };
  }
};

/**
 * Tạo URL thanh toán MoMo
 */
const createMomoPaymentUrl = async (invoiceId, locale = "vi") => {
  const invoice = await Invoice.findByPk(invoiceId);
  if (!invoice) {
    const error = new Error("Không tìm thấy hóa đơn.");
    error.statusCode = 404;
    throw error;
  }

  const { partnerCode, accessKey, secretKey, apiUrl, redirectUrl, ipnUrl } =
    momoConfig;

  // MoMo expects amount in VND, not multiplied by 100 yet, just the base amount
  const amountVND = Math.round(
    parseFloat(invoice.TOTAL_AMOUNT) * USD_TO_VND_RATE
  );
  const orderId = `${invoiceId}-${Date.now()}`; // Gắn invoiceId vào orderId để dễ truy xuất
  const requestId = orderId;
  const orderInfo = `Thanh toan hoa don ${invoiceId}`.replace(
    /[^a-zA-Z0-9 \-]/g,
    ""
  );
  const extraData = ""; // Có thể thêm dữ liệu tùy chỉnh nếu cần
  const requestType = "payWithMethod"; // Hoặc "captureWallet" tùy theo mục đích

  const requestParams = {
    partnerCode: partnerCode,
    accessKey: accessKey,
    requestId: requestId,
    amount: amountVND.toString(), // MoMo expects string for amount
    orderId: orderId,
    orderInfo: orderInfo,
    redirectUrl: redirectUrl,
    ipnUrl: ipnUrl,
    lang: locale,
    extraData: extraData,
    requestType: requestType,
    autoCapture: true, // Tự động xác nhận giao dịch khi thành công
  };

  const signature = createMomoSignature(requestParams, secretKey);

  const requestBody = JSON.stringify({
    ...requestParams,
    signature: signature,
    partnerName: "Shop Online", // Tên hiển thị trên cổng MoMo
    storeId: "YourAppStore", // Tên cửa hàng/ứng dụng của bạn
  });

  console.log("--- MOMO DEBUG [Request Body to MoMo] ---");
  console.log(requestBody);
  console.log("----------------------------------------");

  try {
    const response = await axios.post(apiUrl, requestBody, {
      headers: {
        "Content-Type": "application/json",
        "Content-Length": Buffer.byteLength(requestBody),
      },
    });

    console.log("--- MOMO DEBUG [Response from MoMo] ---");
    console.log(response.data);
    console.log("--------------------------------------");

    if (response.data && response.data.resultCode === 0) {
      // result Code 0 là thành công
      return response.data.payUrl; // hoặc response.data.shortLink
    } else {
      const error = new Error(
        `Lỗi tạo thanh toán MoMo: ${response.data.message || "Không rõ lỗi"}`
      );
      error.statusCode = 500;
      throw error;
    }
  } catch (axiosError) {
    console.error(
      "Error calling MoMo API:",
      axiosError.response ? axiosError.response.data : axiosError.message
    );
    const error = new Error(
      "Không thể kết nối đến cổng thanh toán MoMo hoặc MoMo trả về lỗi."
    );
    error.statusCode = axiosError.response ? axiosError.response.status : 500;
    throw error;
  }
};

/**
 * Xử lý kết quả giao dịch từ MoMo (IPN - Server to Server)
 * @param {object} momoParams - Các tham số do MoMo gửi qua (trong body)
 * @returns {Promise<{message: string, status: number}>} - Trả về response cho MoMo
 */
const processMomoIpn = async (momoParams) => {
  const { partnerCode, accessKey, secretKey } = momoConfig;

  // Lấy chữ ký từ request của MoMo
  const receivedSignature = momoParams.signature;

  // Xây dựng lại raw signature để kiểm tra
  const rawSignatureParams = {
    accessKey: momoParams.accessKey,
    amount: momoParams.amount,
    extraData: momoParams.extraData,
    ipnUrl: momoParams.ipnUrl,
    orderId: momoParams.orderId,
    orderInfo: momoParams.orderInfo,
    partnerCode: momoParams.partnerCode,
    redirectUrl: momoParams.redirectUrl,
    requestId: momoParams.requestId,
    requestType: momoParams.requestType,
  };

  const calculatedSignature = createMomoSignature(
    rawSignatureParams,
    secretKey
  );

  if (receivedSignature === calculatedSignature) {
    const orderId = momoParams.orderId.split("-")[0]; // Lấy invoiceId từ orderId
    const resultCode = momoParams.resultCode;
    const transId = momoParams.transId; // Mã giao dịch của MoMo
    const amount = momoParams.amount; // Số tiền giao dịch

    try {
      const invoice = await Invoice.findByPk(orderId);
      if (!invoice) {
        console.warn(`[MoMo IPN] Order not found for invoice ID: ${orderId}`);
        return { message: "Order not found", status: 404 }; // Trả về 404 nếu không tìm thấy hóa đơn
      }

      const expectedAmountVND = Math.round(
        parseFloat(invoice.TOTAL_AMOUNT) * USD_TO_VND_RATE
      );

      // Kiểm tra trùng lặp và số tiền
      if (invoice.paymentStatus === "paid") {
        console.log(`[MoMo IPN] Order ${orderId} already confirmed.`);
        return { message: "Order already confirmed", status: 200 };
      }
      if (parseInt(amount) !== expectedAmountVND) {
        console.warn(
          `[MoMo IPN] Invalid amount for order ${orderId}. Expected: ${expectedAmountVND}, Received: ${amount}`
        );
        return { message: "Invalid Amount", status: 400 };
      }

      if (resultCode === 0) {
        // Giao dịch thành công
        invoice.paymentStatus = "paid";
        invoice.paymentTransactionId = transId;
        invoice.paymentMethod = "MoMo";
        await invoice.save();
        console.log(
          `[MoMo IPN] Successfully updated payment status to 'paid' for invoice ${orderId}`
        );
        return { message: "Confirm Success", status: 200 };
      } else {
        // Giao dịch thất bại
        invoice.paymentStatus = "failed";
        invoice.paymentTransactionId = transId;
        invoice.paymentMethod = "MoMo";
        await invoice.save();
        console.warn(
          `[MoMo IPN] Payment failed for invoice ${orderId}. Result Code: ${resultCode}`
        );
        return { message: "Payment Failed", status: 200 }; // MoMo vẫn muốn 200 OK để ngừng gửi IPN
      }
    } catch (error) {
      console.error("[MoMo IPN] Error processing:", error);
      return { message: "Unknown error", status: 500 };
    }
  } else {
    // Chữ ký không hợp lệ
    console.warn("[MoMo IPN] Invalid Checksum.");
    return { message: "Invalid Checksum", status: 400 };
  }
};

/**
 * Xử lý khi khách hàng được chuyển hướng về từ MoMo
 * @param {object} momoQueryParams - Các tham số MoMo gửi qua query string
 * @returns {object} - Dữ liệu để chuyển hướng client
 */
const handleMomoReturn = (momoQueryParams) => {
  const { secretKey } = momoConfig;

  const receivedSignature = momoQueryParams.signature;

  // Xây dựng lại raw signature để kiểm tra (tương tự IPN)
  const rawSignatureParams = {
    accessKey: momoQueryParams.accessKey,
    amount: momoQueryParams.amount,
    extraData: momoQueryParams.extraData,
    ipnUrl: momoQueryParams.ipnUrl,
    orderId: momoQueryParams.orderId,
    orderInfo: momoQueryParams.orderInfo,
    partnerCode: momoQueryParams.partnerCode,
    redirectUrl: momoQueryParams.redirectUrl,
    requestId: momoQueryParams.requestId,
    requestType: momoQueryParams.requestType,
  };

  const calculatedSignature = createMomoSignature(
    rawSignatureParams,
    secretKey
  );
  const clientReturnUrl = vnpayConfig.clientUrl + "/payment-result"; // Sử dụng chung clientUrl

  if (receivedSignature === calculatedSignature) {
    const resultCode = parseInt(momoQueryParams.resultCode);
    const orderId = momoQueryParams.orderId.split("-")[0];
    const amount = momoQueryParams.amount;
    const invoice_id = orderId;

    const query = querystring.stringify({
      success: resultCode === 0,
      orderId: orderId,
      invoice_id: invoice_id,
      amount: amount,
      message:
        resultCode === 0
          ? "Giao dịch thành công"
          : `Giao dịch thất bại: ${momoQueryParams.message}`,
    });
    return { redirectUrl: `${clientReturnUrl}?${query}` };
  } else {
    const query = querystring.stringify({
      success: false,
      message: "Chữ ký không hợp lệ",
    });
    return { redirectUrl: `${clientReturnUrl}?${query}` };
  }
};

// Thêm hàm xử lý khi khách hàng được redirect về từ VNPAY
/**
 * Xử lý khi khách hàng được chuyển hướng về từ VNPAY
 * @param {object} vnpayQueryParams - Các tham số VNPAY gửi qua query string
 * @returns {object} - Dữ liệu để chuyển hướng client
 */
const handleVnpayReturn = (vnpayQueryParams) => {
  const clientReturnUrl = vnpayConfig.clientUrl + "/payment-result";
  // Lấy orderId từ vnp_TxnRef (dạng: invoiceId-timestamp)
  const vnp_TxnRef = vnpayQueryParams.vnp_TxnRef || "";
  const orderId = vnp_TxnRef.split("-")[0];
  const invoice_id = orderId;
  const rspCode = vnpayQueryParams.vnp_ResponseCode;
  const amount = vnpayQueryParams.vnp_Amount;
  const message =
    rspCode === "00"
      ? "Giao dịch thành công"
      : `Giao dịch thất bại: ${vnpayQueryParams.vnp_Message || "Không rõ lỗi"}`;

  const query = querystring.stringify({
    success: rspCode === "00",
    orderId: orderId,
    invoice_id: invoice_id,
    amount: amount,
    message: message,
  });
  return { redirectUrl: `${clientReturnUrl}?${query}` };
};

module.exports = {
  createVnpayPaymentUrl,
  processVnpayIpn,
  createMomoPaymentUrl,
  processMomoIpn,
  handleMomoReturn,
  handleVnpayReturn,
};
