// src/routes/showtime-routes.js (Đã cập nhật với JSDoc)
const express = require("express");
const router = express.Router();
const showtimeController = require("../controllers/showtime-controller");
const {
  createShowtimeSchema,
  updateShowtimeSchema,
} = require("../validators/showtime-validator");
const validate = require("../middlewares/validation");
const { auth, authorize } = require("../middlewares/auth");

/**
 * @swagger
 * tags:
 *   name: Showtimes
 *   description: API for managing movie showtimes
 */

/**
 * @swagger
 * /api/showtimes/paginated:
 *   get:
 *     summary: Get a paginated list of showtimes
 *     tags: [Showtimes]
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *         description: The page number to retrieve.
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 10
 *         description: The number of showtimes to retrieve per page.
 *     responses:
 *       200:
 *         description: Successfully retrieved the list of showtimes.
 */
router.get("/paginated", showtimeController.getPaginatedShowtimes);

/**
 * @swagger
 * /api/showtimes/movie/{movieId}:
 *   get:
 *     summary: Get all showtimes for a specific movie
 *     tags: [Showtimes]
 *     parameters:
 *       - in: path
 *         name: movieId
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: The UUID of the movie.
 *     responses:
 *       200:
 *         description: Successfully retrieved showtimes for the specified movie.
 */
router.get("/movie/:movieId", showtimeController.getShowtimesByMovieId);

/**
 * @swagger
 * /api/showtimes/by-date:
 *   get:
 *     summary: Get all showtimes on a specific date
 *     tags: [Showtimes]
 *     parameters:
 *       - in: query
 *         name: date
 *         required: true
 *         schema:
 *           type: string
 *           format: date
 *           example: "2024-10-26"
 *         description: The date to filter showtimes by (YYYY-MM-DD).
 *     responses:
 *       200:
 *         description: Successfully retrieved showtimes for the specified date.
 */
router.get("/by-date", showtimeController.getShowtimesByDate);

// /**
//  * @swagger
//  * /api/showtimes/timeslot:
//  *   get:
//  *     summary: Lấy danh sách suất chiếu theo khung giờ cụ thể
//  *     tags: [Showtimes]
//  *     parameters:
//  *       - in: query
//  *         name: timeSlot
//  *         required: true
//  *         schema:
//  *           type: string
//  *           pattern: '^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$'
//  *           example: "14:00"
//  *         description: Khung giờ (format HH:MM)
//  *       - in: query
//  *         name: date
//  *         required: true
//  *         schema:
//  *           type: string
//  *           format: date
//  *           example: "2024-10-26"
//  *         description: Ngày chiếu
//  *     responses:
//  *       200:
//  *         description: Lấy danh sách suất chiếu theo khung giờ thành công
//  *         content:
//  *           application/json:
//  *             schema:
//  *               type: object
//  *               properties:
//  *                 success:
//  *                   type: boolean
//  *                 message:
//  *                   type: string
//  *                 data:
//  *                   type: object
//  *                   properties:
//  *                     timeSlot:
//  *                       type: string
//  *                     date:
//  *                       type: string
//  *                     totalShowtimes:
//  *                       type: integer
//  *                     showtimes:
//  *                       type: array
//  *                       items:
//  *                         $ref: '#/components/schemas/Showtime'
//  *       400:
//  *         description: Thông tin không hợp lệ
//  */
// router.get("/timeslot", showtimeController.getShowtimesByTimeSlot);

module.exports = router;
