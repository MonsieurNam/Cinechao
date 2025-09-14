const { sequelize } = require("../config/database");
const { ShowtimeSeat, MovieShowtime, Seat, Account } = require("../models");
const { Op } = require("sequelize");
const { ApiError } = require("../utils/ApiError");
const { formatVNDateTimeForClient } = require("../utils/vnDateTime-v02");

/**
 * Lấy danh sách ghế cho một suất chiếu
 * @param {number} showtimeId - ID của suất chiếu
 * @param {number} roomId - ID của phòng chiếu
 * @returns {Array} Danh sách ghế với status
 */
const getSeatsByShowtime = async (showtimeId, roomId) => {
  try {
    // 1. Kiểm tra suất chiếu có tồn tại không
    const showtime = await MovieShowtime.findByPk(showtimeId);
    if (!showtime) {
      throw new ApiError(404, "Showtime không tồn tại");
    }

    // 2. Lấy tất cả ghế trong phòng chiếu với status từ ShowtimeSeat
    const seats = await sequelize.query(
      `
      SELECT 
        s.SEAT_ID as seat_id,
        s.SEAT_CODE as seat_code,
        s.SEAT_TYPE_ID as seat_type_id,
        st.SEAT_TYPE_NAME as seat_type_name,
        st.PRICE as price,
        COALESCE(ss.STATUS, 'available') AS status,
        ss.BOOKED_BY as booked_by,
        ss.BOOKED_AT as booked_at
      FROM SEAT s
      LEFT JOIN SEAT_TYPE st ON s.SEAT_TYPE_ID = st.SEAT_TYPE_ID
      LEFT JOIN SHOWTIMESEAT ss 
        ON ss.SEAT_ID = s.SEAT_ID 
        AND ss.SHOWTIME_ID = :showtimeId
      WHERE s.SEAT_ID BETWEEN :startSeatId AND :endSeatId
        AND s.IS_ACTIVE = 1
      ORDER BY s.SEAT_CODE ASC
    `,
      {
        replacements: {
          showtimeId,
          startSeatId: (roomId - 1) * 146 + 1,
          endSeatId: roomId * 146,
        },
        type: sequelize.QueryTypes.SELECT,
      }
    );

    return seats.map((seat) => ({
      ...seat,
      booked_at: seat.booked_at
        ? formatVNDateTimeForClient(seat.booked_at)
        : null,
    }));
  } catch (error) {
    console.error("[ShowtimeSeatService][getSeatsByShowtime]", error);
    throw error;
  }
};

/**
 * Đặt ghế cho một suất chiếu
 * @param {number} showtimeId - ID của suất chiếu
 * @param {Array} seatIds - Danh sách ID ghế cần đặt
 * @param {number} userId - ID của user đặt ghế
 * @returns {Object} Kết quả đặt ghế
 */
const bookSeats = async (showtimeId, seatIds, userId) => {
  const transaction = await sequelize.transaction();

  try {
    // 1. Kiểm tra suất chiếu có tồn tại không
    const showtime = await MovieShowtime.findByPk(showtimeId);
    if (!showtime) {
      throw new ApiError(404, "Showtime không tồn tại");
    }

    // 2. Kiểm tra user có tồn tại không
    const user = await Account.findByPk(userId);
    if (!user) {
      throw new ApiError(404, "User không tồn tại");
    }

    // 3. Kiểm tra ghế có sẵn không
    const existingSeats = await ShowtimeSeat.findAll({
      where: {
        showtime_id: showtimeId,
        seat_id: { [Op.in]: seatIds },
        status: { [Op.in]: ["booked", "holded"] },
      },
      transaction,
    });

    if (existingSeats.length > 0) {
      const bookedSeats = existingSeats.map((s) => s.seat_id);
      throw new ApiError(
        400,
        `Ghế ${bookedSeats.join(", ")} đã được đặt hoặc giữ`
      );
    }

    // 4. Đặt ghế
    const bookingPromises = seatIds.map((seatId) =>
      ShowtimeSeat.upsert(
        {
          showtime_id: showtimeId,
          seat_id: seatId,
          status: "booked",
          booked_by: userId,
          booked_at: new Date(),
        },
        { transaction }
      )
    );

    await Promise.all(bookingPromises);

    await transaction.commit();

    return {
      success: true,
      message: `Đã đặt thành công ${seatIds.length} ghế`,
      bookedSeats: seatIds,
    };
  } catch (error) {
    await transaction.rollback();
    console.error("[ShowtimeSeatService][bookSeats]", error);
    throw error;
  }
};

/**
 * Hủy đặt ghế
 * @param {number} showtimeId - ID của suất chiếu
 * @param {Array} seatIds - Danh sách ID ghế cần hủy
 * @param {number} userId - ID của user hủy ghế (optional)
 * @returns {Object} Kết quả hủy đặt ghế
 */
const cancelSeats = async (showtimeId, seatIds, userId = null) => {
  const transaction = await sequelize.transaction();

  try {
    // 1. Kiểm tra suất chiếu có tồn tại không
    const showtime = await MovieShowtime.findByPk(showtimeId);
    if (!showtime) {
      throw new ApiError(404, "Showtime không tồn tại");
    }

    // 2. Tìm ghế cần hủy
    const whereClause = {
      showtime_id: showtimeId,
      seat_id: { [Op.in]: seatIds },
      status: { [Op.in]: ["booked", "holded"] },
    };

    // Nếu có userId, chỉ hủy ghế của user đó
    if (userId) {
      whereClause.booked_by = userId;
    }

    const seatsToCancel = await ShowtimeSeat.findAll({
      where: whereClause,
      transaction,
    });

    if (seatsToCancel.length === 0) {
      throw new ApiError(404, "Không tìm thấy ghế cần hủy");
    }

    // 3. Hủy ghế
    await ShowtimeSeat.update(
      {
        status: "available",
        booked_by: null,
        booked_at: null,
      },
      {
        where: {
          showtime_id: showtimeId,
          seat_id: { [Op.in]: seatIds },
        },
        transaction,
      }
    );

    await transaction.commit();

    return {
      success: true,
      message: `Đã hủy thành công ${seatsToCancel.length} ghế`,
      cancelledSeats: seatsToCancel.map((s) => s.seat_id),
    };
  } catch (error) {
    await transaction.rollback();
    console.error("[ShowtimeSeatService][cancelSeats]", error);
    throw error;
  }
};

/**
 * Giữ ghế tạm thời
 * @param {number} showtimeId - ID của suất chiếu
 * @param {Array} seatIds - Danh sách ID ghế cần giữ
 * @param {number} userId - ID của user giữ ghế
 * @returns {Object} Kết quả giữ ghế
 */
const holdSeats = async (showtimeId, seatIds, userId) => {
  const transaction = await sequelize.transaction();

  try {
    // 1. Kiểm tra suất chiếu có tồn tại không
    const showtime = await MovieShowtime.findByPk(showtimeId);
    if (!showtime) {
      throw new ApiError(404, "Showtime không tồn tại");
    }

    // 2. Kiểm tra user có tồn tại không
    const user = await Account.findByPk(userId);
    if (!user) {
      throw new ApiError(404, "User không tồn tại");
    }

    // 3. Kiểm tra ghế có sẵn không
    const existingSeats = await ShowtimeSeat.findAll({
      where: {
        showtime_id: showtimeId,
        seat_id: { [Op.in]: seatIds },
        status: { [Op.in]: ["booked", "holded"] },
      },
      transaction,
    });

    if (existingSeats.length > 0) {
      const bookedSeats = existingSeats.map((s) => s.seat_id);
      throw new ApiError(
        400,
        `Ghế ${bookedSeats.join(", ")} đã được đặt hoặc giữ`
      );
    }

    // 4. Giữ ghế
    const holdPromises = seatIds.map((seatId) =>
      ShowtimeSeat.upsert(
        {
          showtime_id: showtimeId,
          seat_id: seatId,
          status: "holded",
          booked_by: userId,
          booked_at: new Date(),
        },
        { transaction }
      )
    );

    await Promise.all(holdPromises);

    await transaction.commit();

    return {
      success: true,
      message: `Đã giữ thành công ${seatIds.length} ghế`,
      heldSeats: seatIds,
    };
  } catch (error) {
    await transaction.rollback();
    console.error("[ShowtimeSeatService][holdSeats]", error);
    throw error;
  }
};

/**
 * Lấy thông tin chi tiết ghế đã đặt
 * @param {number} showtimeId - ID của suất chiếu
 * @param {number} seatId - ID của ghế
 * @returns {Object} Thông tin ghế
 */
const getSeatDetails = async (showtimeId, seatId) => {
  try {
    const seatInfo = await ShowtimeSeat.findOne({
      where: {
        showtime_id: showtimeId,
        seat_id: seatId,
      },
      include: [
        {
          model: Seat,
          as: "seat",
          include: [
            {
              model: require("../models").SeatType,
              as: "seatType",
            },
          ],
        },
        {
          model: Account,
          as: "bookedByUser",
          attributes: ["account_id", "full_name", "email"],
        },
      ],
    });

    if (!seatInfo) {
      return {
        seat_id: seatId,
        status: "available",
        booked_by: null,
        booked_at: null,
      };
    }

    return {
      seat_id: seatInfo.seat_id,
      status: seatInfo.status,
      booked_by: seatInfo.booked_by,
      booked_at: seatInfo.booked_at
        ? formatVNDateTimeForClient(seatInfo.booked_at)
        : null,
      seat_info: seatInfo.seat,
      booked_by_user: seatInfo.bookedByUser,
    };
  } catch (error) {
    console.error("[ShowtimeSeatService][getSeatDetails]", error);
    throw error;
  }
};

/**
 * Lấy thống kê ghế theo suất chiếu
 * @param {number} showtimeId - ID của suất chiếu
 * @returns {Object} Thống kê ghế
 */
const getSeatStatistics = async (showtimeId) => {
  try {
    const stats = await ShowtimeSeat.findAll({
      where: { showtime_id: showtimeId },
      attributes: [
        "status",
        [sequelize.fn("COUNT", sequelize.col("status")), "count"],
      ],
      group: ["status"],
      raw: true,
    });

    const totalSeats = 146; // Số ghế cố định trong phòng
    const bookedSeats = stats.find((s) => s.status === "booked")?.count || 0;
    const heldSeats = stats.find((s) => s.status === "holded")?.count || 0;
    const availableSeats = totalSeats - bookedSeats - heldSeats;

    return {
      total_seats: totalSeats,
      available_seats: availableSeats,
      booked_seats: bookedSeats,
      held_seats: heldSeats,
      occupancy_rate: (((bookedSeats + heldSeats) / totalSeats) * 100).toFixed(
        2
      ),
    };
  } catch (error) {
    console.error("[ShowtimeSeatService][getSeatStatistics]", error);
    throw error;
  }
};

module.exports = {
  getSeatsByShowtime,
  bookSeats,
  cancelSeats,
  holdSeats,
  getSeatDetails,
  getSeatStatistics,
};
