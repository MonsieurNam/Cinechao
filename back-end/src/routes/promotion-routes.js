const express = require("express");
const router = express.Router();

const promotionController = require("../controllers/promotion-controller");
const {
  validateCreatePromotion,
  validateUpdatePromotion,
  validateDeletePromotion,
} = require("../validators/promotion-validator");
const { auth, authorize } = require("../middlewares/auth");

/**
 * @openapi
 * tags:
 *   name: Promotions
 *   description: API for managing promotions
 */

/**
 * @openapi
 * /api/promotions:
 *   get:
 *     summary: Get all promotions
 *     tags: [Promotions]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Successfully retrieved the list of promotions.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: "Danh sách khuyến mãi được lấy thành công"
 *                 data:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       promotion_id:
 *                         type: string
 *                         example: "uuid-here"
 *                       promotion_code:
 *                         type: string
 *                         example: "SUMMER2024"
 *                       title:
 *                         type: string
 *                         example: "Khuyến mãi mùa hè"
 *                       discount_level:
 *                         type: integer
 *                         example: 20
 *                       detail:
 *                         type: string
 *                         example: "Giảm 20% cho tất cả vé phim"
 *                       start_time:
 *                         type: string
 *                         format: date-time
 *                         example: "2024-06-01T00:00:00.000Z"
 *                       end_time:
 *                         type: string
 *                         format: date-time
 *                         example: "2024-08-31T23:59:59.000Z"
 *                       quantity:
 *                         type: integer
 *                         example: 1000
 *       401:
 *         description: Unauthorized.
 *       403:
 *         description: Forbidden.
 */
router.get("/", promotionController.getAllPromotions);

/**
 * @openapi
 * /api/promotions:
 *   post:
 *     summary: Create a new promotion
 *     tags: [Promotions]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - promotion_code
 *               - title
 *               - discount_level
 *               - start_time
 *               - end_time
 *               - quantity
 *             properties:
 *               promotion_code:
 *                 type: string
 *                 example: "SUMMER2024"
 *               title:
 *                 type: string
 *                 example: "Khuyến mãi mùa hè"
 *               discount_level:
 *                 type: integer
 *                 minimum: 1
 *                 example: 20
 *               detail:
 *                 type: string
 *                 example: "Giảm 20% cho tất cả vé phim"
 *               start_time:
 *                 type: string
 *                 format: date-time
 *                 example: "2024-06-01T00:00:00.000Z"
 *               end_time:
 *                 type: string
 *                 format: date-time
 *                 example: "2024-08-31T23:59:59.000Z"
 *               image:
 *                 type: string
 *                 example: "https://example.com/promotion-image.jpg"
 *               quantity:
 *                 type: integer
 *                 minimum: 1
 *                 example: 1000
 *     responses:
 *       201:
 *         description: Promotion created successfully.
 *       400:
 *         description: Invalid data provided.
 *       401:
 *         description: Unauthorized.
 *       403:
 *         description: Forbidden.
 *       409:
 *         description: Promotion code already exists.
 */
router.post(
  "/",
  auth,
  authorize("admin"),
  validateCreatePromotion,
  promotionController.createPromotion
);

/**
 * @openapi
 * /api/promotions/{id}:
 *   put:
 *     summary: Update promotion information
 *     tags: [Promotions]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Promotion ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               promotion_code:
 *                 type: string
 *                 example: "SUMMER2024_UPDATED"
 *               title:
 *                 type: string
 *                 example: "Khuyến mãi mùa hè cập nhật"
 *               discount_level:
 *                 type: integer
 *                 minimum: 1
 *                 example: 25
 *               detail:
 *                 type: string
 *                 example: "Giảm 25% cho tất cả vé phim"
 *               start_time:
 *                 type: string
 *                 format: date-time
 *                 example: "2024-06-01T00:00:00.000Z"
 *               end_time:
 *                 type: string
 *                 format: date-time
 *                 example: "2024-08-31T23:59:59.000Z"
 *               image:
 *                 type: string
 *                 example: "https://example.com/updated-promotion-image.jpg"
 *               quantity:
 *                 type: integer
 *                 minimum: 1
 *                 example: 1500
 *     responses:
 *       200:
 *         description: Promotion updated successfully.
 *       400:
 *         description: Invalid data provided.
 *       401:
 *         description: Unauthorized.
 *       403:
 *         description: Forbidden.
 *       404:
 *         description: Promotion not found.
 *       409:
 *         description: Promotion code already exists.
 */
router.put(
  "/:id",
  auth,
  authorize("admin"),
  validateUpdatePromotion,
  promotionController.updatePromotion
);

/**
 * @openapi
 * /api/promotions/{id}:
 *   delete:
 *     summary: Delete a promotion
 *     tags: [Promotions]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Promotion ID
 *     responses:
 *       200:
 *         description: Promotion deleted successfully.
 *       401:
 *         description: Unauthorized.
 *       403:
 *         description: Forbidden.
 *       404:
 *         description: Promotion not found.
 */
router.delete(
  "/:id",
  auth,
  authorize("admin"),
  validateDeletePromotion,
  promotionController.deletePromotion
);

/**
 * @openapi
 * /api/promotions/{id}:
 *   get:
 *     summary: Get promotion details by ID
 *     tags: [Promotions]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Promotion ID
 *     responses:
 *       200:
 *         description: Promotion details fetched successfully.
 *       404:
 *         description: Promotion not found.
 */
router.get("/:id", promotionController.getPromotionDetails);

/**
 * @openapi
 * /api/promotions/public/all:
 *   get:
 *     summary: (User/Employee) Lấy danh sách tất cả khuyến mãi
 *     tags: [Promotions]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Lấy danh sách khuyến mãi thành công.
 *       401:
 *         description: Unauthorized.
 */
router.get("/public/all", promotionController.getPromotionsForUser);

/**
 * @openapi
 * /api/promotions/public/{id}:
 *   get:
 *     summary: (User/Employee) Lấy chi tiết một khuyến mãi
 *     tags: [Promotions]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: ID của khuyến mãi
 *     responses:
 *       200:
 *         description: Lấy chi tiết khuyến mãi thành công.
 *       401:
 *         description: Unauthorized.
 *       404:
 *         description: Không tìm thấy khuyến mãi.
 */
router.get("/public/:id", promotionController.getPromotionDetailsForUser);

module.exports = router;
