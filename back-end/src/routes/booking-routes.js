// src/routes/booking-routes.js
const express = require("express");
const router = express.Router();
const bookingController = require("../controllers/booking-controller");
const validate = require("../middlewares/validation");
const { auth, authorize } = require("../middlewares/auth");
const {
  holdSeatsSchema,
  confirmBookingSchema,
  convertScoreSchema,
} = require("../validators/booking-validator");
const Joi = require("joi");

/**
 * @swagger
 * tags:
 *   - name: Booking
 *     description: APIs for Customer online booking flow
 */

/**
 * @swagger
 * /api/booking/movies:
 *   get:
 *     summary: Get all movies (for Customer, Employee, Admin)
 *     tags: [Booking]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of movies
 *       401:
 *         description: Unauthorized - Invalid or missing token
 *       403:
 *         description: Forbidden - Insufficient permissions
 */
router.get(
  "/movies",
  auth,
  authorize("Member", "Employee", "Admin"),
  bookingController.getAllMovies
);

/**
 * @swagger
 * /api/booking/movies/{movieId}:
 *   get:
 *     summary: Get movie details (for Customer, Employee, Admin)
 *     tags: [Booking]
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
 *       401:
 *         description: Unauthorized - Invalid or missing token
 *       403:
 *         description: Forbidden - Insufficient permissions
 *       404:
 *         description: Movie not found
 */
router.get(
  "/movies/:movieId",
  auth,
  authorize("Member", "Employee", "Admin"),
  bookingController.getMovieDetails
);

/**
 * @swagger
 * /api/booking/movies/{movieId}/showtimes:
 *   get:
 *     summary: Get today's showtimes for a movie (for Customer, Employee, Admin)
 *     tags: [Booking]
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
 *       401:
 *         description: Unauthorized - Invalid or missing token
 *       403:
 *         description: Forbidden - Insufficient permissions
 *       404:
 *         description: Movie not found
 */
router.get(
  "/movies/:movieId/showtimes",
  auth,
  authorize("Member", "Employee", "Admin"),
  bookingController.getShowtimesByMovieToday
);

/**
 * @swagger
 * /api/booking/showtimes/{movieShowtimeId}/seats:
 *   get:
 *     summary: Get seat map (2D array) for a showtime
 *     tags: [Booking]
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
 *       401:
 *         description: Unauthorized - Invalid or missing token
 *       403:
 *         description: Forbidden - Insufficient permissions
 */
router.get(
  "/showtimes/:movieShowtimeId/seats",
  auth,
  authorize("Member", "Employee", "Admin"),
  bookingController.getSeatMapByShowtimeId
);

/**
 * @swagger
 * /api/booking/showtimes/{movieShowtimeId}/hold-seats:
 *   post:
 *     summary: Hold seats for a showtime
 *     tags: [Booking]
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
 *       401:
 *         description: Unauthorized - Invalid or missing token
 *       403:
 *         description: Forbidden - Insufficient permissions
 */
router.post(
  "/showtimes/:movieShowtimeId/hold-seats",
  auth,
  authorize("Member", "Employee", "Admin"),
  bookingController.holdSeats
);

/**
 * @swagger
 * /api/booking/showtimes/{movieShowtimeId}/seat-prices:
 *   get:
 *     summary: Get seat prices for a showtime
 *     tags: [Booking]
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
 *       401:
 *         description: Unauthorized - Invalid or missing token
 *       403:
 *         description: Forbidden - Insufficient permissions
 */
router.get(
  "/showtimes/:movieShowtimeId/seat-prices",
  auth,
  authorize("Member", "Employee", "Admin"),
  bookingController.getSeatPrices
);

/**
 * @swagger
 * /api/booking/food-drinks:
 *   get:
 *     summary: Get all active food and drink items with complete information
 *     tags: [Booking]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of all active food and drink items with complete fields
 *       401:
 *         description: Unauthorized - Invalid or missing token
 *       403:
 *         description: Forbidden - Insufficient permissions
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       food_drink_id:
 *                         type: integer
 *                         example: 1
 *                         description: "Unique identifier for the food/drink item"
 *                       food_drink_name:
 *                         type: string
 *                         example: "Small Butter Popcorn"
 *                         description: "Name of the food or drink item"
 *                       quantity:
 *                         type: integer
 *                         example: 100
 *                         description: "Available quantity in stock"
 *                       price:
 *                         type: number
 *                         format: float
 *                         example: 1.5
 *                         description: "Price of the item"
 *                       type:
 *                         type: string
 *                         example: "Popcorn"
 *                         enum: [Popcorn, Drink, Combo]
 *                         description: "Category of the item (Popcorn, Drink, or Combo)"
 *                       status:
 *                         type: integer
 *                         example: 1
 *                         description: "1 = active, 0 = inactive"
 *                       food_drink_url:
 *                         type: string
 *                         example: "http://res.cloudinary.com/dymvwp9dr/image/upload/..."
 *                         description: "Image URL from Cloudinary"
 *             examples:
 *               success_response:
 *                 summary: "Successful response with complete food and drink items data"
 *                 value:
 *                   success: true
 *                   data:
 *                     - food_drink_id: 1
 *                       food_drink_name: "Small Butter Popcorn"
 *                       quantity: 100
 *                       price: 1.5
 *                       type: "Popcorn"
 *                       status: 1
 *                       food_drink_url: "http://res.cloudinary.com/dymvwp9dr/image/upload/v1234567890/popcorn-small.jpg"
 *                     - food_drink_id: 2
 *                       food_drink_name: "Large Butter Popcorn"
 *                       quantity: 100
 *                       price: 1.8
 *                       type: "Popcorn"
 *                       status: 1
 *                       food_drink_url: "http://res.cloudinary.com/dymvwp9dr/image/upload/v1234567890/popcorn-large.jpg"
 *                     - food_drink_id: 3
 *                       food_drink_name: "Cheese Popcorn"
 *                       quantity: 80
 *                       price: 1.5
 *                       type: "Popcorn"
 *                       status: 1
 *                       food_drink_url: "http://res.cloudinary.com/dymvwp9dr/image/upload/v1234567890/cheese-popcorn.jpg"
 *                     - food_drink_id: 4
 *                       food_drink_name: "Caramel Popcorn"
 *                       quantity: 80
 *                       price: 1.8
 *                       type: "Popcorn"
 *                       status: 1
 *                       food_drink_url: "http://res.cloudinary.com/dymvwp9dr/image/upload/v1234567890/caramel-popcorn.jpg"
 *                     - food_drink_id: 5
 *                       food_drink_name: "Coca-Cola (Small)"
 *                       quantity: 100
 *                       price: 1
 *                       type: "Drink"
 *                       status: 1
 *                       food_drink_url: "http://res.cloudinary.com/dymvwp9dr/image/upload/v1234567890/coca-cola-small.jpg"
 *                     - food_drink_id: 6
 *                       food_drink_name: "Coca-Cola (Large)"
 *                       quantity: 100
 *                       price: 1.2
 *                       type: "Drink"
 *                       status: 1
 *                       food_drink_url: "http://res.cloudinary.com/dymvwp9dr/image/upload/v1234567890/coca-cola-large.jpg"
 *                     - food_drink_id: 7
 *                       food_drink_name: "Sprite (Small)"
 *                       quantity: 100
 *                       price: 1
 *                       type: "Drink"
 *                       status: 1
 *                       food_drink_url: "http://res.cloudinary.com/dymvwp9dr/image/upload/v1234567890/sprite-small.jpg"
 *                     - food_drink_id: 8
 *                       food_drink_name: "Sprite (Large)"
 *                       quantity: 100
 *                       price: 1.2
 *                       type: "Drink"
 *                       status: 1
 *                       food_drink_url: "http://res.cloudinary.com/dymvwp9dr/image/upload/v1234567890/sprite-large.jpg"
 *                     - food_drink_id: 9
 *                       food_drink_name: "Fanta (Small)"
 *                       quantity: 100
 *                       price: 1
 *                       type: "Drink"
 *                       status: 1
 *                       food_drink_url: "http://res.cloudinary.com/dymvwp9dr/image/upload/v1234567890/fanta-small.jpg"
 *                     - food_drink_id: 10
 *                       food_drink_name: "Fanta (Large)"
 *                       quantity: 100
 *                       price: 1.2
 *                       type: "Drink"
 *                       status: 1
 *                       food_drink_url: "http://res.cloudinary.com/dymvwp9dr/image/upload/v1234567890/fanta-large.jpg"
 *                     - food_drink_id: 11
 *                       food_drink_name: "Bottled Water"
 *                       quantity: 100
 *                       price: 0.8
 *                       type: "Drink"
 *                       status: 1
 *                       food_drink_url: "http://res.cloudinary.com/dymvwp9dr/image/upload/v1234567890/bottled-water.jpg"
 *                     - food_drink_id: 12
 *                       food_drink_name: "Peach Tea"
 *                       quantity: 60
 *                       price: 1.2
 *                       type: "Drink"
 *                       status: 1
 *                       food_drink_url: "http://res.cloudinary.com/dymvwp9dr/image/upload/v1234567890/peach-tea.jpg"
 *                     - food_drink_id: 13
 *                       food_drink_name: "Combo 1 (Small Popcorn + Coca-Cola Small)"
 *                       quantity: 50
 *                       price: 1.5
 *                       type: "Combo"
 *                       status: 1
 *                       food_drink_url: "http://res.cloudinary.com/dymvwp9dr/image/upload/v1234567890/combo-1.jpg"
 *                     - food_drink_id: 14
 *                       food_drink_name: "Combo 2 (Large Popcorn + 2 Coca-Cola Large)"
 *                       quantity: 50
 *                       price: 2
 *                       type: "Combo"
 *                       status: 1
 *                       food_drink_url: "http://res.cloudinary.com/dymvwp9dr/image/upload/v1234567890/combo-2.jpg"
 *                     - food_drink_id: 15
 *                       food_drink_name: "Combo 3 (Caramel Popcorn + Peach Tea)"
 *                       quantity: 30
 *                       price: 2.2
 *                       type: "Combo"
 *                       status: 1
 *                       food_drink_url: "http://res.cloudinary.com/dymvwp9dr/image/upload/v1234567890/combo-3.jpg"
 */
router.get(
  "/food-drinks",
  auth,
  authorize("Member", "Employee", "Admin"),
  bookingController.getAllFoodDrinks
);

/**
 * @swagger
 * /api/booking/promotions/{promotionCode}:
 *   get:
 *     summary: Get promotion by code
 *     tags: [Booking]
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
 *         description: Promotion details
 *       401:
 *         description: Unauthorized - Invalid or missing token
 *       403:
 *         description: Forbidden - Insufficient permissions
 *       404:
 *         description: Promotion not found
 */
router.get(
  "/promotions/:promotionCode",
  auth,
  authorize("Member", "Employee", "Admin"),
  bookingController.getPromotionByCode
);

/**
 * @swagger
 * /api/booking/confirm-booking:
 *   post:
 *     summary: Confirm booking and create invoice
 *     tags: [Booking]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               movieShowtimeId:
 *                 type: integer
 *               seat_ids:
 *                 type: array
 *                 items:
 *                   type: integer
 *               promotionCode:
 *                 type: string
 *               useScore:
 *                 type: integer
 *               paymentMethod:
 *                 type: string
 *               foodAndDrinks:
 *                 type: array
 *                 items:
 *                   type: object
 *     responses:
 *       200:
 *         description: Booking confirmed successfully
 *       401:
 *         description: Unauthorized - Invalid or missing token
 *       403:
 *         description: Forbidden - Insufficient permissions
 */
router.post(
  "/confirm-booking",
  auth,
  authorize("Member", "Employee", "Admin"),
  bookingController.confirmBooking
);

/**
 * @swagger
 * /api/booking/my-bookings:
 *   get:
 *     summary: Get customer's booking history
 *     tags: [Booking]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of customer's bookings
 *       401:
 *         description: Unauthorized - Invalid or missing token
 *       403:
 *         description: Forbidden - Insufficient permissions
 */
router.get(
  "/my-bookings",
  auth,
  authorize("Member", "Employee", "Admin"),
  bookingController.getMyBookings
);

/**
 * @swagger
 * /api/booking/movies-with-showtimes-today:
 *   get:
 *     summary: Get movies with showtimes today
 *     tags: [Booking]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of movies with showtimes today
 *       401:
 *         description: Unauthorized - Invalid or missing token
 *       403:
 *         description: Forbidden - Insufficient permissions
 */
router.get(
  "/movies-with-showtimes-today",
  auth,
  authorize("Member", "Employee", "Admin"),
  bookingController.getMoviesWithShowtimesToday
);

// ===============================================
// CÁC ROUTE DÀNH CHO NHÂN VIÊN/QUẢN LÝ
// ===============================================

// Áp dụng middleware kiểm tra quyền cho các route quản lý
// router.use('/manage', authorize('Employee', 'Admin'));
// router.use('/convert', authorize('Employee', 'Admin'));

/**
 * @swagger
 * /api/booking/convert:
 *   post:
 *     summary: (Nhân viên) Đổi điểm thành vé cho khách hàng
 *     tags: [Booking]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/ConvertScoreInput'
 *     responses:
 *       200:
 *         description: Đổi điểm thành công
 */
router.post(
  "/convert",
  auth,
  validate(convertScoreSchema),
  bookingController.convertScoreToTicket
);

/**
 * @swagger
 * /api/booking/manage:
 *   get:
 *     summary: Tìm kiếm tất cả đơn đặt vé của một tài khoản
 *     description: API này trả về tất cả hóa đơn của một tài khoản cụ thể, không phân trang.
 *     tags: [Booking]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: accountId
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: ID của tài khoản cần tìm tất cả các đơn đặt vé.
 *     responses:
 *       200:
 *         description: Thành công. Trả về một mảng các hóa đơn.
 *       400:
 *         description: Thiếu accountId.
 */
router.get(
  "/manage",
  auth,
  authorize("Employee", "Admin"),
  bookingController.manageBookings
);

/**
 * @swagger
 * /api/booking/manage/{id}:
 *   get:
 *     summary: Lấy chi tiết một đơn đặt vé
 *     tags: [Booking]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string, format: uuid }
 *         description: Mã của đơn đặt vé (invoice_id)
 *     responses:
 *       200:
 *         description: Thành công
 *       404:
 *         description: Không tìm thấy đơn đặt vé
 */
router.get(
  "/manage/:id",
  auth,
  authorize("Employee", "Admin"),
  bookingController.getBookingDetails
);

/**
 * @swagger
 * /api/booking/seats/{seatId}/release:
 *   put:
 *     summary: Release seat back to available status
 *     tags: [Booking]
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
 *       401:
 *         description: Unauthorized - Invalid or missing token
 *       403:
 *         description: Forbidden - Insufficient permissions
 */
router.put(
  "/seats/:seatId/release",
  auth,
  authorize("Member", "Employee", "Admin"),
  bookingController.releaseSeat
);

// Định nghĩa lại hàm validate cục bộ để tránh lỗi import
const validateLocal = (schema) => (req, res, next) => {
  const { error } = schema.validate(req.body);
  if (error) {
    const messages = error.details.map((i) => i.message).join(",");
    return res
      .status(400)
      .json({ success: false, message: `Validation error: ${messages}` });
  }
  next();
};

module.exports = router;
