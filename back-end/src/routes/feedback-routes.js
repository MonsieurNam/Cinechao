// src/routes/feedback-routes.js

const express = require("express");
const router = express.Router();
const feedbackController = require("../controllers/feedback-controller");
const validate = require("../middlewares/validation"); // Giả sử bạn có middleware này
const { auth, authorize } = require("../middlewares/auth"); // Giả sử bạn có middleware này
const { createFeedbackSchema, updateFeedbackSchema } = require("../validators/feedback-validator");

/**
 * @swagger
 * tags:
 *   name: Feedbacks
 *   description: API để quản lý feedback của người dùng
 */

/**
 * @swagger
 * /api/feedbacks:
 *   get:
 *     summary: Lấy danh sách tất cả feedback
 *     tags: [Feedbacks]
 *     parameters:
 *       - in: query
 *         name: page
 *         schema: { type: integer, default: 1 }
 *       - in: query
 *         name: limit
 *         schema: { type: integer, default: 10 }
 *       - in: query
 *         name: movie_id
 *         schema: { type: string, format: uuid }
 *         description: Lọc feedback theo ID của phim
 *     responses:
 *       200:
 *         description: Thành công
 */
router.get("/", feedbackController.getAllFeedbacks);

/**
 * @swagger
 * /api/feedbacks:
 *   post:
 *     summary: Tạo một feedback mới
 *     tags: [Feedbacks]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               account_id: { type: string, format: uuid }
 *               movie_id: { type: string, format: uuid }
 *               rating: { type: integer, minimum: 1, maximum: 5 }
 *               comment: { type: string }
 *     responses:
 *       201:
 *         description: Tạo thành công
 *       409:
 *         description: Người dùng đã feedback cho phim này rồi
 */
router.post("/", validate(createFeedbackSchema), feedbackController.createFeedback);

/**
 * @swagger
 * /api/feedbacks/{id}:
 *   put:
 *     summary: Cập nhật một feedback
 *     tags: [Feedbacks]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               rating: { type: integer, minimum: 1, maximum: 5 }
 *               comment: { type: string }
 *     responses:
 *       200:
 *         description: Cập nhật thành công
 *       404:
 *         description: Không tìm thấy feedback
 */
router.put("/:id", validate(updateFeedbackSchema), feedbackController.updateFeedback);

/**
 * @swagger
 * /api/feedbacks/{id}:
 *   delete:
 *     summary: Xóa một feedback
 *     tags: [Feedbacks]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *     responses:
 *       200:
 *         description: Xóa thành công
 *       404:
 *         description: Không tìm thấy feedback
 */
router.delete("/:id", feedbackController.deleteFeedback);

module.exports = router;