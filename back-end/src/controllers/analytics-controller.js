// (Không thay đổi)
const analyticsService = require("../services/analytics-service");

/**
 * @openapi
 * tags:
 *   name: Analytics
 *   description: API for retrieving various analytics data
 */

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
const getRevenueSummary = async (req, res, next) => {
  try {
    const summary = await analyticsService.getRevenueSummary();
    res.status(200).json(summary);
  } catch (error) {
    next(error);
  }
};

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
const getRevenueByRange = async (req, res, next) => {
  try {
    const { from, to } = req.query;
    const data = await analyticsService.getRevenueByRange(from, to);
    res.status(200).json({ data });
  } catch (error) {
    next(error);
  }
};

// ==========================================
// 2. Ticket Analytics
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
const getTicketsSummary = async (req, res, next) => {
  try {
    const summary = await analyticsService.getTicketsSummary();
    res.status(200).json(summary);
  } catch (error) {
    next(error);
  }
};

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
const getTicketsByRange = async (req, res, next) => {
  try {
    const { from, to } = req.query;
    const data = await analyticsService.getTicketsByRange(from, to);
    res.status(200).json({ data });
  } catch (error) {
    next(error);
  }
};

// ==========================================
// 3. Showtime Analytics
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
const getShowtimesSummary = async (req, res, next) => {
  try {
    const summary = await analyticsService.getShowtimesSummary();
    res.status(200).json(summary);
  } catch (error) {
    next(error);
  }
};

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
const getShowtimesByRange = async (req, res, next) => {
  try {
    const { from, to } = req.query;
    const data = await analyticsService.getShowtimesByRange(from, to);
    res.status(200).json({ data });
  } catch (error) {
    next(error);
  }
};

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
const getShowtimesSummaryByRoom = async (req, res, next) => {
  try {
    const data = await analyticsService.getShowtimesSummaryByRoom();
    res.status(200).json({ data });
  } catch (error) {
    next(error);
  }
};

// ==========================================
// 7. Promotion Analytics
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
 *                   example: 10
 *                 active:
 *                   type: number
 *                   example: 5
 *                 expired:
 *                   type: number
 *                   example: 3
 *       401:
 *         description: Unauthorized.
 *       403:
 *         description: Forbidden.
 */
const getPromotionsSummary = async (req, res, next) => {
  try {
    const summary = await analyticsService.getPromotionsSummary();
    res.status(200).json(summary);
  } catch (error) {
    next(error);
  }
};

// ==========================================
// 8. Product Analytics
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
const getProductSummary = async (req, res, next) => {
  try {
    const summary = await analyticsService.getProductSummary();
    res.status(200).json(summary);
  } catch (error) {
    next(error);
  }
};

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
 *       401:
 *         description: Unauthorized.
 *       403:
 *         description: Forbidden.
 */
const getProductSummaryByItem = async (req, res, next) => {
  // Đổi tên controller function
  try {
    const data = await analyticsService.getProductSummaryByItem(); // Gọi hàm service mới
    res.status(200).json({ data });
  } catch (error) {
    next(error);
  }
};

// ==========================================
// 9. Top Movies Analytics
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
 *                       movie_name:
 *                         type: string
 *                         example: "Movie A"
 *                       tickets_sold:
 *                         type: number
 *                         example: 500
 *                       revenue:
 *                         type: number
 *                         example: 25000000
 *       401:
 *         description: Unauthorized.
 *       403:
 *         description: Forbidden.
 */
const getTopMovies = async (req, res, next) => {
  try {
    const { limit } = req.query;
    const data = await analyticsService.getTopMovies(limit);
    res.status(200).json(data);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getRevenueSummary,
  getRevenueByRange,
  getTicketsSummary,
  getTicketsByRange,
  getShowtimesSummary,
  getShowtimesByRange,
  getShowtimesSummaryByRoom,
  getPromotionsSummary,
  getProductSummary,
  getProductSummaryByItem,
  getTopMovies,
};
