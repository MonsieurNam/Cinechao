// src/routes/payment-routes.js
const express = require("express");
const router = express.Router();
const paymentController = require("../controllers/payment-controller");
const validate = require("../middlewares/validation");
const { auth } = require("../middlewares/auth"); // Middleware xác thực của bạn

const {
  createVnpayPaymentSchema,
  createMomoPaymentSchema,
} = require("../validators/payment-validator");

/**
 * @swagger
 * tags:
 *   name: Payments
 *   description: API để xử lý thanh toán qua các cổng
 */

/**
 * @swagger
 * /api/payments/vnpay/create:
 *   post:
 *     summary: Tạo URL để thanh toán qua cổng VNPay
 *     tags: [Payments]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               invoiceId:
 *                 type: string
 *                 format: uuid
 *                 description: ID của hóa đơn cần thanh toán
 *                 example: "2B577FD1-6A89-411F-8FD5-2878B0101147"
 *               locale:
 *                 type: string
 *                 description: "Ngôn ngữ giao diện thanh toán ('vn' hoặc 'en')"
 *                 example: "vn"
 *             required:
 *               - invoiceId
 *     responses:
 *       200:
 *         description: Tạo link thanh toán thành công.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 message:
 *                   type: string
 *                 data:
 *                   type: object
 *                   properties:
 *                     paymentUrl:
 *                       type: string
 *                       format: uri
 *       404:
 *         description: Không tìm thấy hóa đơn.
 */
router.post(
  "/vnpay/create",
  validate(createVnpayPaymentSchema),
  paymentController.createVnpayPayment
);

/**
 * @swagger
 * /api/payments/vnpay/return:
 *   get:
 *     summary: Xử lý khi VNPay chuyển hướng người dùng về.
 *     tags: [Payments]
 *     description: Người dùng không gọi trực tiếp API này. Đây là URL để cấu hình trong `vnp_ReturnUrl`.
 *     responses:
 *       302:
 *         description: Chuyển hướng người dùng về trang kết quả trên frontend.
 */
router.get("/vnpay/return", paymentController.handleVnpayReturn);

/**
 * @swagger
 * /api/payments/vnpay/ipn:
 *   get:
 *     summary: Xử lý khi server VNPay gọi để thông báo kết quả (IPN).
 *     tags: [Payments]
 *     description: Server VNPay sẽ tự động gọi API này.
 *     responses:
 *       200:
 *         description: Trả về kết quả cho VNPay.
 */
router.get("/vnpay/ipn", paymentController.processVnpayIpn);

/**
 * @swagger
 * /api/payments/momo/create:
 *   post:
 *     summary: Tạo URL để thanh toán qua cổng MoMo
 *     tags: [Payments]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               invoiceId:
 *                 type: string
 *                 format: uuid
 *                 description: ID của hóa đơn cần thanh toán
 *                 example: "2B577FD1-6A89-411F-8FD5-2878B0101147"
 *               locale:
 *                 type: string
 *                 description: "Ngôn ngữ giao diện thanh toán ('vi' hoặc 'en')"
 *                 example: "vi"
 *             required:
 *               - invoiceId
 *     responses:
 *       200:
 *         description: Tạo link thanh toán thành công.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 message:
 *                   type: string
 *                 data:
 *                   type: object
 *                   properties:
 *                     paymentUrl:
 *                       type: string
 *                       format: uri
 *       404:
 *         description: Không tìm thấy hóa đơn.
 *       500:
 *         description: Lỗi từ cổng thanh toán MoMo.
 */
router.post(
  "/momo/create",
  validate(createMomoPaymentSchema),
  paymentController.createMomoPayment
);

/**
 * @swagger
 * /api/payments/momo/return:
 *   get:
 *     summary: Xử lý khi MoMo chuyển hướng người dùng về.
 *     tags: [Payments]
 *     description: Người dùng không gọi trực tiếp API này. Đây là URL để cấu hình trong MoMo Redirect URL.
 *     responses:
 *       302:
 *         description: Chuyển hướng người dùng về trang kết quả trên frontend.
 */
router.get("/momo/return", paymentController.handleMomoReturn);

/**
 * @swagger
 * /api/payments/momo/ipn:
 *   post:
 *     summary: Xử lý khi server MoMo gọi để thông báo kết quả (IPN).
 *     tags: [Payments]
 *     description: Server MoMo sẽ tự động gọi API này (thường là POST request).
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               partnerCode: { type: string }
 *               accessKey: { type: string }
 *               requestId: { type: string }
 *               amount: { type: number }
 *               orderId: { type: string }
 *               orderInfo: { type: string }
 *               orderType: { type: string }
 *               transId: { type: string }
 *               message: { type: string }
 *               localMessage: { type: string }
 *               responseTime: { type: string }
 *               errorCode: { type: number }
 *               payType: { type: string }
 *               extraData: { type: string }
 *               signature: { type: string }
 *               status: { type: number }
 *               resultCode: { type: number }
 *     responses:
 *       200:
 *         description: Trả về kết quả cho MoMo.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *       400:
 *         description: Chữ ký không hợp lệ.
 *       404:
 *         description: Không tìm thấy đơn hàng.
 *       500:
 *         description: Lỗi hệ thống.
 */
router.post("/momo/ipn", paymentController.processMomoIpn); // MoMo IPN thường là POST

module.exports = router;
