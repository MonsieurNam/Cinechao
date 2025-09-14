const sellingService = require("../services/selling-service");

const getAllMovies = async (req, res, next) => {
  try {
    const movies = await sellingService.getAllMovies();
    res.status(200).json({ success: true, data: movies });
  } catch (error) {
    next(error);
  }
};

const getMovieDetails = async (req, res, next) => {
  try {
    const { movieId } = req.params;
    const movie = await sellingService.getMovieDetails(movieId);
    if (!movie)
      return res
        .status(404)
        .json({ success: false, message: "Movie not found" });
    res.status(200).json({ success: true, data: movie });
  } catch (error) {
    next(error);
  }
};

const getShowtimesByMovieToday = async (req, res, next) => {
  const movieId = req.params.movieId;
  const showtimes = await sellingService.getShowtimesByMovieToday(movieId);
  if (!showtimes || showtimes.length === 0) {
    return res
      .status(200)
      .json({ success: false, message: "No showtimes available for today." });
  }
  res.status(200).json({ success: true, data: showtimes });
};

const getSeatMapByShowtimeId = async (req, res, next) => {
  try {
    const { movieShowtimeId } = req.params;
    const seatMap = await sellingService.getSeatMapByShowtimeId(
      movieShowtimeId
    );
    res.status(200).json({ success: true, data: seatMap });
  } catch (error) {
    next(error);
  }
};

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
    const result = await sellingService.holdSeats(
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
    const result = await sellingService.getSeatPrices(
      Number(movieShowtimeId),
      seat_ids
    );
    res.status(200).json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
};

const getAllFoodDrinks = async (req, res, next) => {
  try {
    const result = await sellingService.getAllFoodDrinks();
    res.status(200).json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
};

const getPromotionByCode = async (req, res, next) => {
  try {
    const { promotionCode } = req.params;
    const result = await sellingService.getPromotionByCode(promotionCode);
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

const getAccountByPhoneNumber = async (req, res) => {
  try {
    const { phone_number } = req.query;

    if (!phone_number) {
      return res.status(400).json({
        success: false,
        message: "Phone number is required",
      });
    }

    const account = await sellingService.getAccountByPhoneNumber(phone_number);

    if (!account) {
      return res.status(404).json({
        success: false,
        message: "Account not found with this phone number",
      });
    }

    res.json({
      success: true,
      data: account,
    });
  } catch (error) {
    console.error("Error getting account by phone number:", error);
    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

const getMoviesWithShowtimesToday = async (req, res, next) => {
  try {
    const movies = await sellingService.getMoviesWithShowtimesToday();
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

const releaseSeat = async (req, res, next) => {
  try {
    const { seatId } = req.params;

    if (!seatId || isNaN(Number(seatId))) {
      return res.status(400).json({
        success: false,
        message: "Seat ID is required and must be a valid number",
      });
    }

    const result = await sellingService.releaseSeat(Number(seatId));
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
  getAccountByPhoneNumber,
  getMoviesWithShowtimesToday,
  releaseSeat,
};
