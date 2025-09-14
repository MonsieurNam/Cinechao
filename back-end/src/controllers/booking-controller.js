// src/controllers/booking-controller.js
const bookingService = require("../services/booking-service");

/**
 * [API: GET /all-movies]
 */
const getAllMovies = async (req, res, next) => {
  try {
    const movies = await bookingService.getAllMovies();
    res.status(200).json({ success: true, data: movies });
  } catch (error) {
    next(error);
  }
};

/**
 * [API: GET /movie-details/:movieId]
 */
const getMovieDetails = async (req, res, next) => {
  try {
    const { movieId } = req.params;
    const movie = await bookingService.getMovieDetails(movieId);
    if (!movie)
      return res
        .status(404)
        .json({ success: false, message: "Movie not found" });
    res.status(200).json({ success: true, data: movie });
  } catch (error) {
    next(error);
  }
};

/**
 * [API: GET /showtimes-by-movie-today/:movieId]
 */
const getShowtimesByMovieToday = async (req, res, next) => {
  const movieId = req.params.movieId;
  const showtimes = await bookingService.getShowtimesByMovieToday(movieId);
  if (!showtimes || showtimes.length === 0) {
    return res
      .status(200)
      .json({ success: false, message: "No showtimes available for today." });
  }
  res.status(200).json({ success: true, data: showtimes });
};

/**
 * [API: GET /seat-map-by-showtime-id/:movieShowtimeId]
 */
const getSeatMapByShowtimeId = async (req, res, next) => {
  try {
    const { movieShowtimeId } = req.params;
    const seatMap = await bookingService.getSeatMapByShowtimeId(
      movieShowtimeId
    );
    res.status(200).json({ success: true, data: seatMap });
  } catch (error) {
    next(error);
  }
};

/**
 * [API: POST /hold]
 */
const holdSeats = async (req, res, next) => {
  try {
    const { movieShowtimeId } = req.params;
    const { seat_ids } = req.body;
    const accountId = req.user && req.user.id;
    if (!Array.isArray(seat_ids) || seat_ids.length === 0) {
      return res
        .status(400)
        .json({ success: false, message: "Danh sách ghế không hợp lệ" });
    }
    if (!accountId) {
      return res
        .status(401)
        .json({ success: false, message: "Không xác định được tài khoản" });
    }
    const result = await bookingService.holdSeats(
      Number(movieShowtimeId),
      seat_ids,
      accountId
    );
    res.status(200).json({ success: true, data: result });
  } catch (error) {
    // Xử lý error message từ service
    const errorMessage = error.message || "Failed to hold seats";

    // Kiểm tra nếu là lỗi ghế đã được đặt
    if (errorMessage.includes("have been booked before")) {
      return res.status(400).json({
        success: false,
        message: errorMessage,
        errorType: "SEATS_ALREADY_BOOKED",
      });
    }

    // Các lỗi khác
    return res.status(400).json({
      success: false,
      message: errorMessage,
    });
  }
};

/**
 * [API: GET /seat-prices]
 */
const getSeatPrices = async (req, res, next) => {
  try {
    const { movieShowtimeId } = req.params;
    let { seat_ids } = req.query;
    if (!seat_ids) {
      return res.status(400).json({
        success: false,
        message: "seat_ids is required as a query parameter",
      });
    }
    if (typeof seat_ids === "string") {
      seat_ids = seat_ids
        .split(",")
        .map((id) => Number(id.trim()))
        .filter((id) => !isNaN(id));
    }
    if (!Array.isArray(seat_ids) || seat_ids.length === 0) {
      return res.status(400).json({
        success: false,
        message: "seat_ids must be a non-empty array of numbers",
      });
    }
    const result = await bookingService.getSeatPrices(
      Number(movieShowtimeId),
      seat_ids
    );
    res.status(200).json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
};

/**
 * [API: GET /all-food-drinks]
 */
const getAllFoodDrinks = async (req, res, next) => {
  try {
    const result = await bookingService.getAllFoodDrinks();

    if (!result || result.length === 0) {
      return res.status(200).json({
        success: true,
        data: [],
        message: "No food and drink items available.",
      });
    }

    res.status(200).json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
};

/**
 * [API: GET /promotion-by-code/:promotionCode]
 */
const getPromotionByCode = async (req, res, next) => {
  try {
    const { promotionCode } = req.params;
    const result = await bookingService.getPromotionByCode(promotionCode);
    if (!result) {
      return res
        .status(404)
        .json({ success: false, message: "Promotion not found" });
    }
    if (result.expired) {
      return res
        .status(400)
        .json({ success: false, message: "This promotion code has expired." });
    }
    res.status(200).json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
};

/**
 * [API: POST /confirm]
 */
const confirmBooking = async (req, res, next) => {
  try {
    const accountId = req.user && req.user.id;
    const bookingData = req.body;

    if (!accountId) {
      return res
        .status(401)
        .json({ success: false, message: "Không xác định được tài khoản" });
    }

    const result = await bookingService.confirmBooking(accountId, bookingData);
    res.status(200).json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
};

/**
 * [API: GET /history/:accountId]
 */
const getMyBookings = async (req, res, next) => {
  try {
    const accountId = req.user && req.user.id;
    if (!accountId) {
      return res
        .status(401)
        .json({ success: false, message: "Không xác định được tài khoản" });
    }

    const bookings = await bookingService.getMyBookings(accountId);
    res.status(200).json({ success: true, data: bookings });
  } catch (error) {
    next(error);
  }
};

/**
 * [API: GET /movies-with-showtimes-today]
 */
const getMoviesWithShowtimesToday = async (req, res, next) => {
  try {
    const movies = await bookingService.getMoviesWithShowtimesToday();
    if (!movies || movies.length === 0) {
      return res.status(200).json({
        success: false,
        data: [],
        message: "No movies with showtimes today.",
      });
    }
    res.status(200).json({ success: true, data: movies });
  } catch (error) {
    next(error);
  }
};

/**
 * [API: GET /manage]
 */
const manageBookings = async (req, res, next) => {
  try {
    // Lấy accountId từ query string, ví dụ: /api/bookings/manage?accountId=...
    const { accountId } = req.query;

    // Gọi service với chỉ accountId
    const bookings = await bookingService.manageBookings(accountId);

    res.status(200).json({ success: true, data: bookings });
  } catch (error) {
    next(error);
  }
};

/**
 * [API: GET /manage/:id]
 */
const getBookingDetails = async (req, res, next) => {
  try {
    const { id } = req.params;
    const bookingDetails = await bookingService.getBookingDetails(id);
    res.status(200).json({ success: true, data: bookingDetails });
  } catch (error) {
    next(error);
  }
};

/**
 * [API: POST /convert] - Convert score to ticket
 */
const convertScoreToTicket = async (req, res, next) => {
  try {
    // TODO: Implement convert score to ticket logic
    // This should convert customer score to movie ticket
    res.status(200).json({
      success: true,
      message: "Score converted to ticket successfully",
      data: req.body,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * [API: PUT /release-seat/:seatId] - Release seat back to available
 */
const releaseSeat = async (req, res, next) => {
  try {
    const { seatId } = req.params;

    if (!seatId || isNaN(Number(seatId))) {
      return res.status(400).json({
        success: false,
        message: "Seat ID is required and must be a valid number",
      });
    }

    const result = await bookingService.releaseSeat(Number(seatId));
    res.status(200).json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAllMovies,
  getMovieDetails,
  getShowtimesByMovieToday,
  getSeatMapByShowtimeId,
  holdSeats,
  getSeatPrices,
  getAllFoodDrinks,
  getPromotionByCode,
  confirmBooking,
  getMyBookings,
  getMoviesWithShowtimesToday,
  manageBookings,
  getBookingDetails,
  convertScoreToTicket,
  releaseSeat,
};
