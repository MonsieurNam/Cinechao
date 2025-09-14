// src/routes/chatbot-routes.js

const express = require("express");
const router = express.Router();
const chatbotController = require("../controllers/chatbot-controller");
const { auth, authorize } = require("../middlewares/auth"); // Sử dụng middleware xác thực/phân quyền hiện có

/**
 * @openapi
 * tags:
 *   name: Chatbot
 *   description: AI Assistant Chatbot API
 */

/**
 * @openapi
 * /api/chatbot/ask:
 *   post:
 *     summary: Ask a question to the AI assistant to query SQL Server data.
 *     tags: [Chatbot]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - message
 *             properties:
 *               message:
 *                 type: string
 *                 example: "Doanh thu tổng từ tất cả hóa đơn đã thanh toán là bao nhiêu?"
 *                 description: The question to ask the AI assistant.
 *     responses:
 *       200:
 *         description: Successfully received AI assistant's answer from SQL query.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 answer:
 *                   type: string
 *                   example: "Tổng doanh thu từ hóa đơn đã thanh toán là 15000000 VNĐ."
 *       400:
 *         description: Invalid input (e.g., missing message).
 *       401:
 *         description: Unauthorized.
 *       403:
 *         description: Forbidden.
 *       500:
 *         description: Internal server error (e.g., AI service error, database error).
 */
router.post(
  "/ask",
  chatbotController.askChatbot
);

module.exports = router;