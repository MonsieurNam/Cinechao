const express = require("express");
const router = express.Router();
const { auth, authorize } = require("../middlewares/auth");
const sellingController = require("../controllers/selling-controller");
const invoiceController = require("../controllers/invoice-controller");

/**
 * @swagger
 * tags:
 *   - name: Selling
 *     description: APIs for Employee ticket selling flow
 */

/**
 * @swagger
 * /api/selling/movies:
 *   get:
 *     summary: Get all movies (for Employee)
 *     tags: [Selling]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of movies
 */
router.get(
  "/movies",
  auth,
  authorize("Employee"),
  sellingController.getAllMovies
);

/**
 * @swagger
 * /api/selling/movies/{movieId}:
 *   get:
 *     summary: Get movie details (for Employee)
 *     tags: [Selling]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: movieId
 *         required: true
 *         schema:
 *           type: string
 *         description: Movie ID
 *     responses:
 *       200:
 *         description: Movie details
 *       404:
 *         description: Movie not found
 */
router.get(
  "/movies/:movieId",
  auth,
  authorize("Employee"),
  sellingController.getMovieDetails
);

/**
 * @swagger
 * /api/selling/movies/{movieId}/showtimes:
 *   get:
 *     summary: Get today's showtimes for a movie (for Employee)
 *     tags: [Selling]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: movieId
 *         required: true
 *         schema:
 *           type: string
 *         description: Movie ID
 *     responses:
 *       200:
 *         description: List of showtimes for today
 *       404:
 *         description: Movie not found
 */
router.get(
  "/movies/:movieId/showtimes",
  auth,
  authorize("Employee"),
  sellingController.getShowtimesByMovieToday
);

/**
 * @swagger
 * /api/selling/showtimes/{movieShowtimeId}/seats:
 *   get:
 *     summary: Get seat map (2D array) for a showtime
 *     tags: [Selling]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: movieShowtimeId
 *         required: true
 *         schema:
 *           type: integer
 *         description: Showtime ID
 *     responses:
 *       200:
 *         description: List of seats (2D array) for the showtime
 */
router.get(
  "/showtimes/:movieShowtimeId/seats",
  auth,
  authorize("Employee"),
  sellingController.getSeatMapByShowtimeId
);

/**
 * @swagger
 * /api/selling/showtimes/{movieShowtimeId}/hold-seats:
 *   post:
 *     summary: Hold seats for a showtime
 *     tags: [Selling]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: movieShowtimeId
 *         required: true
 *         schema:
 *           type: integer
 *         description: Showtime ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               seat_ids:
 *                 type: array
 *                 items:
 *                   type: integer
 *     responses:
 *       200:
 *         description: List of held seats and their expire time
 */
router.post(
  "/showtimes/:movieShowtimeId/hold-seats",
  auth,
  authorize("Employee"),
  sellingController.holdSeats
);

/**
 * @swagger
 * /api/selling/showtimes/{movieShowtimeId}/seat-prices:
 *   get:
 *     summary: Get seat prices for a showtime
 *     tags: [Selling]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: movieShowtimeId
 *         required: true
 *         schema:
 *           type: integer
 *         description: Showtime ID
 *       - in: query
 *         name: seat_ids
 *         required: true
 *         schema:
 *           type: string
 *         description: Comma-separated list of seat IDs (e.g. 1,2,3)
 *     responses:
 *       200:
 *         description: List of seats and their prices
 */
router.get(
  "/showtimes/:movieShowtimeId/seat-prices",
  auth,
  authorize("Employee"),
  sellingController.getSeatPrices
);

/**
 * @swagger
 * /api/selling/food-drinks:
 *   get:
 *     summary: Get all food and drink items
 *     tags: [Selling]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of all food and drink items
 */
router.get(
  "/food-drinks",
  auth,
  authorize("Employee"),
  sellingController.getAllFoodDrinks
);

/**
 * @swagger
 * /api/selling/promotions/{promotionCode}:
 *   get:
 *     summary: Get promotion info by promotion code
 *     tags: [Selling]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: promotionCode
 *         required: true
 *         schema:
 *           type: string
 *         description: Promotion code
 *     responses:
 *       200:
 *         description: Promotion info
 *       404:
 *         description: Promotion not found
 */
router.get(
  "/promotions/:promotionCode",
  auth,
  authorize("Employee"),
  sellingController.getPromotionByCode
);

/**
 * @swagger
 * /api/selling/accounts:
 *   get:
 *     summary: Get account info by phone number
 *     tags: [Selling]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: phone_number
 *         required: true
 *         schema:
 *           type: string
 *         description: Customer phone number
 *     responses:
 *       200:
 *         description: Account info
 *       404:
 *         description: Account not found
 *       400:
 *         description: Phone number is required
 */
router.get(
  "/accounts",
  auth,
  authorize("Employee"),
  sellingController.getAccountByPhoneNumber
);

/**
 * @swagger
 * /api/selling/movies-with-showtimes-today:
 *   get:
 *     summary: Get all movies with showtimes today (for Employee)
 *     tags: [Selling]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of movies with showtimes today
 */
router.get(
  "/movies-with-showtimes-today",
  auth,
  authorize("Employee"),
  sellingController.getMoviesWithShowtimesToday
);

/**
 * @swagger
 * /api/selling/seats/{seatId}/release:
 *   put:
 *     summary: Release seat back to available status
 *     tags: [Selling]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: seatId
 *         required: true
 *         schema:
 *           type: integer
 *         description: Seat ID to release
 *     responses:
 *       200:
 *         description: Seat released successfully
 *       400:
 *         description: Invalid seat ID
 */
router.put(
  "/seats/:seatId/release",
  auth,
  authorize("Employee"),
  sellingController.releaseSeat
);

module.exports = router;
