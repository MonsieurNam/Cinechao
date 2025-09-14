// src/routes/analytics-routes.js

const express = require("express");
const router = express.Router();

const analyticsController = require("../controllers/analytics-controller");
const { auth, authorize } = require("../middlewares/auth");
const { validateGetTopMovies } = require("../validators/analytics-validator"); // Sẽ tạo validator này

/**
 * @openapi
 * tags:
 *   name: Analytics
 *   description: API for retrieving various analytics data
 */

// ==========================================
// Revenue Analytics (Existing)
// ==========================================

/**
 * @openapi
 * /api/analytics/revenue/summary:
 *   get:
 *     summary: Get revenue summary (today, this week, this month)
 *     tags: [Analytics]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Successfully retrieved revenue summary.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 today:
 *                   type: object
 *                   properties:
 *                     revenue:
 *                       type: number
 *                     currency:
 *                       type: string
 *                 this_week:
 *                   type: object
 *                   properties:
 *                     revenue:
 *                       type: number
 *                     currency:
 *                       type: string
 *                 this_month:
 *                   type: object
 *                   properties:
 *                     revenue:
 *                       type: number
 *                     currency:
 *                       type: string
 *       401:
 *         description: Unauthorized.
 *       403:
 *         description: Forbidden.
 */
router.get(
  "/revenue/summary",
  auth,
  authorize("admin"),
  analyticsController.getRevenueSummary
);

/**
 * @openapi
 * /api/analytics/revenue:
 *   get:
 *     summary: Get revenue by date range
 *     tags: [Analytics]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: from
 *         schema:
 *           type: string
 *           format: date
 *         description: Start date (YYYY-MM-DD)
 *       - in: query
 *         name: to
 *         schema:
 *           type: string
 *           format: date
 *         description: End date (YYYY-MM-DD)
 *     responses:
 *       200:
 *         description: Successfully retrieved revenue by date range.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 data:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       date:
 *                         type: string
 *                       revenue:
 *                         type: number
 *                       currency:
 *                         type: string
 *       401:
 *         description: Unauthorized.
 *       403:
 *         description: Forbidden.
 */
router.get(
  "/revenue",
  auth,
  authorize("admin"),
  analyticsController.getRevenueByRange
);

// ==========================================
// 2. Ticket Analytics (New)
// ==========================================

/**
 * @openapi
 * /api/analytics/tickets/summary:
 *   get:
 *     summary: Get ticket count summary (today, this week, this month)
 *     tags: [Analytics]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Successfully retrieved ticket count summary.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 today:
 *                   type: object
 *                   properties:
 *                     count:
 *                       type: number
 *                       example: 50
 *                 this_week:
 *                   type: object
 *                   properties:
 *                     count:
 *                       type: number
 *                       example: 300
 *                 this_month:
 *                   type: object
 *                   properties:
 *                     count:
 *                       type: number
 *                       example: 1200
 *       401:
 *         description: Unauthorized.
 *       403:
 *         description: Forbidden.
 */
router.get(
  "/tickets/summary",
  auth,
  authorize("admin"),
  analyticsController.getTicketsSummary
);

/**
 * @openapi
 * /api/analytics/tickets:
 *   get:
 *     summary: Get ticket count by date range
 *     tags: [Analytics]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: from
 *         schema:
 *           type: string
 *           format: date
 *         description: Start date (YYYY-MM-DD)
 *       - in: query
 *         name: to
 *         schema:
 *           type: string
 *           format: date
 *         description: End date (YYYY-MM-DD)
 *     responses:
 *       200:
 *         description: Successfully retrieved ticket count by date range.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 data:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       date:
 *                         type: string
 *                         example: "2023-10-26"
 *                       count:
 *                         type: number
 *                         example: 50
 *       401:
 *         description: Unauthorized.
 *       403:
 *         description: Forbidden.
 */
router.get(
  "/tickets",
  auth,
  authorize("admin"),
  analyticsController.getTicketsByRange
);

// ==========================================
// 3. Showtime Analytics (New)
// ==========================================

/**
 * @openapi
 * /api/analytics/showtimes/summary:
 *   get:
 *     summary: Get showtime count summary (today, this week, this month)
 *     tags: [Analytics]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Successfully retrieved showtime count summary.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 today:
 *                   type: object
 *                   properties:
 *                     count:
 *                       type: number
 *                       example: 10
 *                 this_week:
 *                   type: object
 *                   properties:
 *                     count:
 *                       type: number
 *                       example: 70
 *                 this_month:
 *                   type: object
 *                   properties:
 *                     count:
 *                       type: number
 *                       example: 300
 *       401:
 *         description: Unauthorized.
 *       403:
 *         description: Forbidden.
 */
router.get(
  "/showtimes/summary",
  auth,
  authorize("admin"),
  analyticsController.getShowtimesSummary
);

/**
 * @openapi
 * /api/analytics/showtimes:
 *   get:
 *     summary: Get showtime count by date range
 *     tags: [Analytics]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: from
 *         schema:
 *           type: string
 *           format: date
 *         description: Start date (YYYY-MM-DD)
 *       - in: query
 *         name: to
 *         schema:
 *           type: string
 *           format: date
 *         description: End date (YYYY-MM-DD)
 *     responses:
 *       200:
 *         description: Successfully retrieved showtime count by date range.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 data:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       date:
 *                         type: string
 *                         example: "2023-10-26"
 *                       count:
 *                         type: number
 *                         example: 10
 *       401:
 *         description: Unauthorized.
 *       403:
 *         description: Forbidden.
 */
router.get(
  "/showtimes",
  auth,
  authorize("admin"),
  analyticsController.getShowtimesByRange
);

/**
 * @openapi
 * /api/analytics/showtimes/by-room:
 *   get:
 *     summary: Get showtime count summary by cinema room (today, this week, this month)
 *     tags: [Analytics]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Successfully retrieved showtime count summary by room.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 data:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       cinema_room_id:
 *                         type: integer
 *                         example: 1
 *                       cinema_room_name:
 *                         type: string
 *                         example: "Phòng 1"
 *                       today:
 *                         type: object
 *                         properties:
 *                           count:
 *                             type: number
 *                             example: 5
 *                       this_week:
 *                         type: object
 *                         properties:
 *                           count:
 *                             type: number
 *                             example: 30
 *                       this_month:
 *                         type: object
 *                         properties:
 *                           count:
 *                             type: number
 *                             example: 120
 *       401:
 *         description: Unauthorized.
 *       403:
 *         description: Forbidden.
 */
router.get(
  "/showtimes/by-room",
  auth,
  authorize("admin"),
  analyticsController.getShowtimesSummaryByRoom
);

// ==========================================
// 7. Promotion Analytics (New)
// ==========================================

/**
 * @openapi
 * /api/analytics/promotions/summary:
 *   get:
 *     summary: Get promotion summary (total, active, expired)
 *     tags: [Analytics]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Successfully retrieved promotion summary.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 total:
 *                   type: number
 *                   example: 15
 *                 active:
 *                   type: number
 *                   example: 8
 *                 expired:
 *                   type: number
 *                   example: 7
 *       401:
 *         description: Unauthorized.
 *       403:
 *         description: Forbidden.
 */
router.get(
  "/promotions/summary",
  auth,
  authorize("admin"),
  analyticsController.getPromotionsSummary
);

// ==========================================
// 8. Product Analytics (New)
// ==========================================

/**
 * @openapi
 * /api/analytics/products/summary:
 *   get:
 *     summary: Get product sales summary (total_sold, total_revenue)
 *     tags: [Analytics]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Successfully retrieved product sales summary.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 total_sold:
 *                   type: number
 *                   example: 150
 *                 total_revenue:
 *                   type: number
 *                   example: 7500000
 *                 currency:
 *                   type: string
 *                   example: "USD"
 *       401:
 *         description: Unauthorized.
 *       403:
 *         description: Forbidden.
 */
router.get(
  "/products/summary",
  auth,
  authorize("admin"),
  analyticsController.getProductSummary
);

/**
 * @openapi
 * /api/analytics/products/by-item:
 *   get:
 *     summary: Get product sales summary grouped by product types (Popcorn, Drink, Combo, etc.)
 *     tags: [Analytics]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Successfully retrieved product sales summary by type.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 data:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       type:
 *                         type: string
 *                         example: "Popcorn"
 *                         description: "Product type (Popcorn, Drink, Combo, etc.)"
 *                       total_sold:
 *                         type: number
 *                         example: 100
 *                         description: "Total quantity sold for this type"
 *                       total_revenue:
 *                         type: number
 *                         example: 500000
 *                         description: "Total revenue for this type"
 *                       currency:
 *                         type: string
 *                         example: "USD"
 *                         description: "Currency code"
 *             examples:
 *               success_response:
 *                 summary: "Successful response with product sales grouped by type"
 *                 value:
 *                   data:
 *                     - type: "Popcorn"
 *                       total_sold: 67
 *                       total_revenue: 105.6
 *                       currency: "USD"
 *                     - type: "Drink"
 *                       total_sold: 16
 *                       total_revenue: 17.4
 *                       currency: "USD"
 *                     - type: "Combo"
 *                       total_sold: 2
 *                       total_revenue: 3.7
 *                       currency: "USD"
 *       401:
 *         description: Unauthorized.
 *       403:
 *         description: Forbidden.
 */
router.get(
  "/products/by-item", // Đổi đường dẫn URL
  auth,
  authorize("admin"),
  analyticsController.getProductSummaryByItem // Gọi controller mới
);

// ==========================================
// 9. Top Movies Analytics (New)
// ==========================================

/**
 * @openapi
 * /api/analytics/movies/top:
 *   get:
 *     summary: Get top selling movies
 *     tags: [Analytics]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           minimum: 1
 *           default: 5
 *         description: Number of top movies to return.
 *     responses:
 *       200:
 *         description: Successfully retrieved top movies.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 data:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       movie_id:
 *                         type: integer
 *                         example: 101
 *                       movie_name_english:
 *                         type: string
 *                         example: "Movie A"
 *                       # ĐÃ XÓA: tickets_sold không còn được trả về
 *                       revenue:
 *                         type: number
 *                         example: 25000000
 *       400:
 *         description: Invalid query parameters.
 *       401:
 *         description: Unauthorized.
 *       403:
 *         description: Forbidden.
 */
router.get(
  "/movies/top",
  auth,
  authorize("admin"),
  validateGetTopMovies,
  analyticsController.getTopMovies
);

module.exports = router;
