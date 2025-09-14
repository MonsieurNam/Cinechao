const invoiceService = require("../services/invoice-service");
const Joi = require("joi");
const { ApiError } = require("../utils/ApiError");

// Validator cho request body
const createInvoiceSchema = Joi.object({
  account_id: Joi.string().required(),
  total_amount: Joi.number().positive().required(),
  use_score: Joi.number().integer().min(0).default(0),
  promotion_id: Joi.string().allow(null),
  payment_method: Joi.string().required(),
  movie_id: Joi.string().required(),
  seat_ids: Joi.array().items(Joi.string()).min(1).required(),
  food_drink_items: Joi.array()
    .items(
      Joi.object({
        food_drink_id: Joi.string().required(),
        quantity: Joi.number().integer().positive().required(),
      })
    )
    .default([]),
  movie_showtime_id: Joi.string().required(),
  status: Joi.string().valid("pending", "paid", "cancelled").default("pending"),
});

exports.createInvoice = async (req, res, next) => {
  try {
    const { error, value } = createInvoiceSchema.validate(req.body);
    if (error) {
      throw new Error(error.details[0].message);
    }

    const result = await invoiceService.createInvoice(value);
    res.status(201).json({
      success: true,
      data: result,
    });
  } catch (error) {
    next(new ApiError(400, error.message));
  }
};

/**
 * Hold seats for invoice (copy from selling controller)
 * POST /api/invoices/:movieShowtimeId/hold-seats
 */
exports.holdSeats = async (req, res, next) => {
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

    const result = await invoiceService.holdSeats(
      Number(movieShowtimeId),
      seat_ids,
      accountId
    );

    res.status(200).json({ success: true, data: result });
  } catch (error) {
    // Kiểm tra nếu là lỗi ghế đã được đặt
    if (error.message && error.message.includes("have been booked before")) {
      return res.status(400).json({
        success: false,
        message: error.message,
        errorType: "SEATS_ALREADY_BOOKED",
      });
    }

    // Các lỗi khác
    next(new ApiError(400, error.message));
  }
};

/**
 * Release seat back to available status
 * PUT /api/invoices/seats/:seatId/release
 */
exports.releaseSeat = async (req, res, next) => {
  try {
    const { seatId } = req.params;

    if (!seatId || isNaN(Number(seatId))) {
      return res.status(400).json({
        success: false,
        message: "Seat ID is required and must be a valid number",
      });
    }

    const result = await invoiceService.releaseSeat(Number(seatId));
    res.status(200).json({ success: true, data: result });
  } catch (error) {
    next(new ApiError(400, error.message));
  }
};

/**
 * Get seat map for a showtime (copy from selling controller)
 * GET /api/invoices/:movieShowtimeId/seats
 */
exports.getSeatMapByShowtimeId = async (req, res, next) => {
  try {
    const { movieShowtimeId } = req.params;
    const seatMap = await invoiceService.getSeatMapByShowtimeId(
      movieShowtimeId
    );
    res.status(200).json({ success: true, data: seatMap });
  } catch (error) {
    next(new ApiError(400, error.message));
  }
};

/**
 * Cập nhật trạng thái ghế từ "hold" thành "booked" (thanh toán thành công)
 * PUT /api/invoices/:invoiceId/seats/booked
 */
exports.updateSeatsToBooked = async (req, res, next) => {
  try {
    const { invoiceId } = req.params;

    const result = await invoiceService.updateSeatsToBooked(invoiceId);

    res.status(200).json({
      success: true,
      data: result,
    });
  } catch (error) {
    next(new ApiError(400, error.message));
  }
};

/**
 * Cập nhật trạng thái ghế từ "hold" thành "available" (thanh toán thất bại)
 * PUT /api/invoices/:invoiceId/seats/available
 */
exports.updateSeatsToAvailable = async (req, res, next) => {
  try {
    const { invoiceId } = req.params;

    const result = await invoiceService.updateSeatsToAvailable(invoiceId);

    res.status(200).json({
      success: true,
      data: result,
    });
  } catch (error) {
    next(new ApiError(400, error.message));
  }
};

/**
 * Cập nhật kho đồ ăn/uống (trừ số lượng)
 * PUT /api/invoices/:invoiceId/inventory
 */
exports.updateFoodDrinkInventory = async (req, res, next) => {
  try {
    const { invoiceId } = req.params;

    const result = await invoiceService.updateFoodDrinkInventory(invoiceId);

    res.status(200).json({
      success: true,
      data: result,
    });
  } catch (error) {
    next(new ApiError(400, error.message));
  }
};

/**
 * Ghi log điểm thưởng (cộng điểm và sử dụng điểm)
 * POST /api/invoices/:invoiceId/score-log
 */
exports.logScoreTransaction = async (req, res, next) => {
  try {
    const { invoiceId } = req.params;

    const result = await invoiceService.logScoreTransaction(invoiceId);

    res.status(200).json({
      success: true,
      data: result,
    });
  } catch (error) {
    next(new ApiError(400, error.message));
  }
};

// Controller confirmPayment đã được xóa vì không cần thiết
// Thay vào đó sử dụng các API riêng biệt:
// - updateSeatsToBooked: cập nhật ghế thành booked
// - updateFoodDrinkInventory: cập nhật kho đồ ăn/uống
// - updateInvoiceStatus: cập nhật status invoice
// - logScoreTransaction: ghi log điểm thưởng

/**
 * Cập nhật status cho invoice
 * PUT /api/invoices/:invoiceId/status
 */
exports.updateInvoiceStatus = async (req, res, next) => {
  try {
    const { invoiceId } = req.params;
    const { status } = req.body;

    // Validate status
    if (!status || !["paid", "failed"].includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Status phải là 'paid' hoặc 'failed'",
      });
    }

    const result = await invoiceService.updateInvoiceStatus(invoiceId, status);

    res.status(200).json({
      success: true,
      data: result,
    });
  } catch (error) {
    next(new ApiError(400, error.message));
  }
};

/**
 * Tự động cập nhật ghế thành available sau khi phim kết thúc
 * PUT /api/invoices/auto-update-seats-after-movie/:movieShowtimeId
 */
exports.autoUpdateSeatsAfterMovieEnd = async (req, res, next) => {
  try {
    const { movieShowtimeId } = req.params;

    const result = await invoiceService.autoUpdateSeatsAfterMovieEnd(
      movieShowtimeId
    );

    res.status(200).json({
      success: true,
      data: result,
    });
  } catch (error) {
    next(new ApiError(400, error.message));
  }
};

/**
 * Tự động cập nhật ghế hold hết hạn (sau 15 phút)
 * PUT /api/invoices/auto-update-expired-holds
 */
exports.autoUpdateExpiredHoldSeats = async (req, res, next) => {
  try {
    const result = await invoiceService.autoUpdateExpiredHoldSeats();

    res.status(200).json({
      success: true,
      data: result,
    });
  } catch (error) {
    next(new ApiError(400, error.message));
  }
};

/**
 * Tự động cập nhật invoice pending quá 15 phút thành failed
 * PUT /api/invoices/auto-update-expired-pending
 */
exports.autoUpdateExpiredPendingInvoices = async (req, res, next) => {
  try {
    const result = await invoiceService.autoUpdateExpiredPendingInvoices();

    res.status(200).json({
      success: true,
      data: result,
    });
  } catch (error) {
    next(new ApiError(400, error.message));
  }
};

/**
 * Chạy tất cả auto update (invoice + seats)
 * PUT /api/invoices/run-all-auto-updates
 */
exports.runAllAutoUpdates = async (req, res, next) => {
  try {
    const { runAutoUpdate } = require("../utils/autoUpdateScheduler");
    await runAutoUpdate();

    res.status(200).json({
      success: true,
      message: "Auto update process completed successfully",
    });
  } catch (error) {
    next(new ApiError(400, error.message));
  }
};

/**
 * Lấy thông tin chi tiết của invoice để hiển thị trên trang thanh toán thành công
 * GET /api/invoices/:invoiceId/details
 */
exports.getInvoiceDetails = async (req, res, next) => {
  try {
    const { invoiceId } = req.params;

    if (!invoiceId) {
      return res.status(400).json({
        success: false,
        message: "Invoice ID là bắt buộc",
      });
    }

    const result = await invoiceService.getInvoiceDetails(invoiceId);

    res.status(200).json({
      success: true,
      data: result,
    });
  } catch (error) {
    next(new ApiError(400, error.message));
  }
};

/**
 * Lấy tất cả hóa đơn
 */
exports.getAllInvoices = async (req, res, next) => {
  try {
    const result = await invoiceService.getAllInvoices(req.query);
    res.status(200).json({
      success: true,
      data: result.invoices,
      pagination: {
        totalItems: result.totalItems,
        totalPages: result.totalPages,
        currentPage: result.currentPage,
      },
    });
  } catch (error) {
    next(new ApiError(500, error.message));
  }
};

/**
 * Lấy tất cả hóa đơn theo Account ID
 */
exports.getInvoicesByAccountId = async (req, res, next) => {
  try {
    const { account_id } = req.params;
    const result = await invoiceService.getInvoicesByAccountId(
      account_id,
      req.query
    );
    res.status(200).json({
      success: true,
      data: result.invoices,
      pagination: {
        totalItems: result.totalItems,
        totalPages: result.totalPages,
        currentPage: result.currentPage,
      },
    });
  } catch (error) {
    next(new ApiError(500, error.message));
  }
};
