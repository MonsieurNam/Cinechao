const express = require("express");
const router = express.Router();
const { auth, authorize } = require("../middlewares/auth");
const { validateCreateMovie } = require("../validators/movie-validator");
const adminMovieController = require("../controllers/admin-movie-controller");
const genresController = require("../controllers/genres-controller");
const productionCompanyController = require("../controllers/production-company-controller");
const movieVersionController = require("../controllers/movie-version-controller");
const cinemaRoomController = require("../controllers/cinema-room-controller");
const adminMemberController = require("../controllers/admin-member-controller");
const bookingController = require("../controllers/booking-controller");

/**
 * @swagger
 * tags:
 *   - name: AdminMovie
 *     description: APIs for Admin movie management
 */

/**
 * @swagger
 * /api/admin/movies:
 *   get:
 *     summary: Get all movies (for Admin)
 *     tags: [AdminMovie]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of movies
 */
router.get(
  "/movies",
  auth,
  authorize("Admin"),
  adminMovieController.getAllMovies
);

/**
 * @swagger
 * /api/admin/movies/with-status:
 *   get:
 *     summary: Get all movies with status (for Admin)
 *     tags: [AdminMovie]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of movies with status information
 */
router.get(
  "/movies/with-status",
  auth,
  authorize("Admin"),
  adminMovieController.getAllMoviesWithStatus
);

/**
 * @swagger
 * /api/admin/movies/{movieId}:
 *   get:
 *     summary: Get movie details (for Admin)
 *     tags: [AdminMovie]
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
  authorize("Admin"),
  adminMovieController.getMovieDetails
);

/**
 * @swagger
 * /api/admin/movies:
 *   post:
 *     summary: Add a new movie (Admin only)
 *     tags: [AdminMovie]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               movie_name_english: { type: string }
 *               director: { type: string }
 *               actor: { type: string }
 *               content: { type: string }
 *               from_date: { type: string, format: date }
 *               to_date: { type: string, format: date }
 *               trailer_url: { type: string }
 *               poster_url: { type: string }
 *               banner_url: { type: string }
 *               duration: { type: integer }
 *               age_rating: { type: string }
 *               version_id: { type: integer }
 *               company_id: { type: integer }
 *               genres: { type: array, items: { type: integer } }
 *             required:
 *               - movie_name_english
 *               - director
 *               - actor
 *               - content
 *               - from_date
 *               - to_date
 *               - duration
 *               - age_rating
 *               - version_id
 *               - company_id
 *               - genres
 *
 *             Note: banner_url, poster_url, and trailer_url are optional fields
 *     responses:
 *       201:
 *         description: Movie created successfully
 *       400:
 *         description: Invalid data
 */
router.post(
  "/movies",
  auth,
  authorize("Admin"),
  validateCreateMovie,
  adminMovieController.createMovie
);

/**
 * @swagger
 * /api/admin/movies/{movieId}:
 *   put:
 *     summary: Update a movie (Admin only)
 *     tags: [AdminMovie]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: movieId
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: Movie ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               movie_name_english: { type: string }
 *               director: { type: string }
 *               actor: { type: string }
 *               content: { type: string }
 *               from_date: { type: string, format: date }
 *               to_date: { type: string, format: date }
 *               trailer_url: { type: string }
 *               poster_url: { type: string }
 *               banner_url: { type: string }
 *               duration: { type: integer }
 *               age_rating: { type: string }
 *               version_id: { type: integer }
 *               company_id: { type: integer }
 *               genres: { type: array, items: { type: integer } }
 *     responses:
 *       200:
 *         description: Movie updated
 *       400:
 *         description: Invalid data
 *   delete:
 *     summary: Delete a movie (Admin only)
 *     tags: [AdminMovie]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: movieId
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: Movie ID
 *     responses:
 *       200:
 *         description: Movie deleted
 *       404:
 *         description: Movie not found
 */
router.put(
  "/movies/:movieId",
  auth,
  authorize("Admin"),
  adminMovieController.updateMovie
);
router.delete(
  "/movies/:movieId",
  auth,
  authorize("Admin"),
  adminMovieController.deleteMovie
);

/**
 * @swagger
 * /api/admin/movies/{movieId}/restore:
 *   put:
 *     summary: Restore a movie (Admin only)
 *     tags: [AdminMovie]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: movieId
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: Movie ID
 *     responses:
 *       200:
 *         description: Movie restored successfully
 *       404:
 *         description: Movie not found
 */
router.put(
  "/movies/:movieId/restore",
  auth,
  authorize("Admin"),
  adminMovieController.restoreMovie
);

// Genres
/**
 * @swagger
 * /api/admin/genres:
 *   get:
 *     summary: Get all movie genres
 *     tags: [AdminMovie]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of genres
 *   post:
 *     summary: Add a new movie genre
 *     tags: [AdminMovie]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               genresName: { type: string }
 *             required: [genresName]
 *     responses:
 *       201:
 *         description: Genre created successfully
 *       400:
 *         description: Invalid data
 */
router.get("/genres", auth, authorize("Admin"), genresController.getAllGenres);
router.post("/genres", auth, authorize("Admin"), genresController.createGenre);

// Production Company
/**
 * @swagger
 * /api/admin/production-companies:
 *   get:
 *     summary: Get all production companies
 *     tags: [AdminMovie]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of production companies
 *   post:
 *     summary: Add a new production company
 *     tags: [AdminMovie]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               company_name: { type: string }
 *               address: { type: string }
 *               phone: { type: string }
 *               email: { type: string }
 *             required: [company_name]
 *     responses:
 *       201:
 *         description: Production company created successfully
 *       400:
 *         description: Invalid data
 */
router.get(
  "/production-companies",
  auth,
  authorize("Admin"),
  productionCompanyController.getAllProductionCompanies
);
router.post(
  "/production-companies",
  auth,
  authorize("Admin"),
  productionCompanyController.createProductionCompany
);

// Movie Version
/**
 * @swagger
 * /api/admin/movie-versions:
 *   get:
 *     summary: Get all movie versions
 *     tags: [AdminMovie]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of movie versions
 */
router.get(
  "/movie-versions",
  auth,
  authorize("Admin"),
  movieVersionController.getAllMovieVersions
);

/**
 * @swagger
 * /api/admin/cinema-rooms:
 *   get:
 *     summary: Get all cinema rooms
 *     tags: [AdminMovie]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of cinema rooms
 */
router.get(
  "/cinema-rooms",
  auth,
  authorize("Admin"),
  cinemaRoomController.getAllCinemaRooms
);

/**
 * @swagger
 * /api/admin/showtimes:
 *   post:
 *     summary: Add multiple showtimes for a movie (Admin only)
 *     tags: [AdminMovie]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               movieId: { type: string, format: uuid }
 *               showtimes:
 *                 type: array
 *                 items:
 *                   type: object
 *                   properties:
 *                     cinema_room_id: { type: integer }
 *                     date: { type: string, format: date }
 *                     time: { type: string, example: "14:00" }
 *                 example:
 *                   - cinema_room_id: 1
 *                     date: "2025-08-01"
 *                     time: "14:00"
 *                   - cinema_room_id: 2
 *                     date: "2025-08-01"
 *                     time: "16:00"
 *             required: [movieId, showtimes]
 *     responses:
 *       200:
 *         description: Kết quả từng showtime (thành công/lỗi)
 *       400:
 *         description: Dữ liệu không hợp lệ
 */
router.post(
  "/showtimes",
  auth,
  authorize("Admin"),
  adminMovieController.addMovieShowtimes
);

/**
 * @swagger
 * /api/admin/showtimes/movie/{movieId}:
 *   get:
 *     summary: Get all showtimes for a movie (Admin only)
 *     tags: [AdminMovie]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: movieId
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: Movie ID
 *     responses:
 *       200:
 *         description: List of showtimes for the movie
 */
router.get(
  "/showtimes/movie/:movieId",
  auth,
  authorize("Admin"),
  adminMovieController.getShowtimesByMovie
);

/**
 * @swagger
 * /api/admin/showtimes/{showtimeId}:
 *   put:
 *     summary: Update a showtime (Admin only)
 *     tags: [AdminMovie]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: showtimeId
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
 *               cinema_room_id: { type: integer }
 *               date: { type: string, format: date }
 *               time: { type: string, example: "14:00" }
 *     responses:
 *       200:
 *         description: Showtime updated
 *       400:
 *         description: Invalid data
 *   delete:
 *     summary: Delete a showtime (Admin only)
 *     tags: [AdminMovie]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: showtimeId
 *         required: true
 *         schema:
 *           type: integer
 *         description: Showtime ID
 *     responses:
 *       200:
 *         description: Showtime deleted
 *       404:
 *         description: Showtime not found
 */
router.put(
  "/showtimes/:showtimeId",
  auth,
  authorize("Admin"),
  adminMovieController.updateShowtime
);
router.delete(
  "/showtimes/:showtimeId",
  auth,
  authorize("Admin"),
  adminMovieController.deleteShowtime
);

/**
 * @swagger
 * /api/admin/members:
 *   get:
 *     summary: Get all members (Admin only)
 *     tags: [MemberManageAdmin]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of members
 */
router.get(
  "/members",
  auth,
  authorize("Admin"),
  adminMemberController.getAllMembers
);
/**
 * @swagger
 * /api/admin/members/{accountId}:
 *   get:
 *     summary: Get member details (Admin only)
 *     tags: [MemberManageAdmin]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: accountId
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: Account ID
 *     responses:
 *       200:
 *         description: Member details
 *       404:
 *         description: Member not found
 */
router.get(
  "/members/:accountId",
  auth,
  authorize("Admin"),
  adminMemberController.getMemberDetails
);

/**
 * @swagger
 * /api/admin/bookings:
 *   get:
 *     summary: Lấy danh sách tất cả vé đã đặt (Admin)
 *     tags: [BookedTicketManageAdmin]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: accountId
 *         schema:
 *           type: string
 *         description: Lọc theo accountId (tùy chọn)
 *     responses:
 *       200:
 *         description: Danh sách vé đã đặt
 */
router.get(
  "/bookings",
  auth,
  authorize("Admin"),
  bookingController.manageBookings
);

/**
 * @swagger
 * /api/admin/bookings/{bookingId}:
 *   get:
 *     summary: Lấy chi tiết vé đã đặt (Admin)
 *     tags: [BookedTicketManageAdmin]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: bookingId
 *         required: true
 *         schema:
 *           type: string
 *         description: Mã hóa đơn/vé
 *     responses:
 *       200:
 *         description: Chi tiết vé đã đặt
 *       404:
 *         description: Không tìm thấy vé
 */
router.get(
  "/bookings/:id",
  auth,
  authorize("Admin"),
  bookingController.getBookingDetails
);

/**
 * @swagger
 * /api/admin/showtimes/calendar:
 *   get:
 *     summary: Lấy tất cả suất chiếu cho giao diện calendar (Admin)
 *     tags: [AdminMovie]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Danh sách suất chiếu cho calendar
 */
router.get(
  "/showtimes/calendar",
  auth,
  authorize("Admin"),
  adminMovieController.getAllShowtimesForCalendar
);

module.exports = router;
