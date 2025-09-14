const { sequelize } = require("../config/database");
const moment = require("moment-timezone");
const { v4: uuidv4 } = require("uuid");
const db = require("../models");
const { formatVNDateTimeForClient } = require("../utils/vnDateTime-v02");
// const { formatDateTimeForClient } = require("../utils/dateTimeUtils");

exports.createInvoice = async (data) => {
  // Tính điểm tích lũy (add_score)
  const add_score = Math.floor(Number(data.total_amount) * 10);
  const invoice_id = uuidv4();

  // Lấy thời gian hiện tại tại Việt Nam - giống như API hold seat
  const bookingDate = moment()
    .tz("Asia/Ho_Chi_Minh")
    .format("YYYY-MM-DD HH:mm:ss");

  // Transaction để đảm bảo đồng bộ
  return await sequelize.transaction(async (t) => {
    // Insert vào INVOICE
    const insertQuery = `
      INSERT INTO INVOICE (
        INVOICE_ID, ACCOUNT_ID, BOOKING_DATE, TOTAL_AMOUNT, USE_SCORE, ADD_SCORE, PROMOTION_ID, PAYMENT_METHOD, CREATED_AT, MOVIE_ID, MOVIE_SHOWTIME_ID, STATUS
      ) VALUES (
        :invoice_id, :account_id, :booking_date, :total_amount, :use_score, :add_score, :promotion_id, :payment_method, :created_at, :movie_id, :movie_showtime_id, :status
      )
    `;
    await sequelize.query(insertQuery, {
      replacements: {
        invoice_id,
        account_id: data.account_id || null,
        booking_date: bookingDate,
        total_amount: data.total_amount,
        use_score: data.use_score,
        add_score,
        promotion_id: data.promotion_id || null,
        payment_method: data.payment_method,
        created_at: bookingDate,
        movie_id: data.movie_id,
        movie_showtime_id: data.movie_showtime_id,
        status: data.status || "pending",
      },
      type: sequelize.QueryTypes.INSERT,
      transaction: t,
    });

    // Insert nhiều seat vào InvoiceSeat
    if (Array.isArray(data.seat_ids)) {
      for (const seat_id of data.seat_ids) {
        await db.InvoiceSeat.create(
          {
            INVOICE_ID: invoice_id,
            SEAT_ID: seat_id,
          },
          { transaction: t }
        );
      }
    }

    // Insert nhiều food drink vào InvoiceFoodDrink
    if (Array.isArray(data.food_drink_items)) {
      for (const item of data.food_drink_items) {
        await db.InvoiceFoodDrink.create(
          {
            INVOICE_ID: invoice_id,
            FOOD_DRINK_ID: item.food_drink_id,
            QUANTITY: item.quantity,
          },
          { transaction: t }
        );
      }
    }

    // Trả về đúng format - sử dụng bookingDate đã lấy từ moment-timezone
    return {
      invoice_id,
      total_amount: Number(data.total_amount),
      use_score: data.use_score,
      add_score,
      booking_date: bookingDate,
      status: data.status || "pending",
    };
  });
};

/**
 * Hold seats for invoice (copy from selling service)
 * @param {number} movieShowtimeId
 * @param {number[]} seatIds
 * @param {string} accountId
 * @returns {Promise<{seat_id, seat_code, seat_type_name, price, status, expire_time}[]>}
 */
exports.holdSeats = async (movieShowtimeId, seatIds, accountId) => {
  const models = require("../models");
  const { Op } = require("sequelize");
  const moment = require("moment-timezone");
  const HOLD_MINUTES = 15;
  const now = moment().tz("Asia/Ho_Chi_Minh").format("YYYY-MM-DD HH:mm:ss");
  const expireTime = moment()
    .tz("Asia/Ho_Chi_Minh")
    .add(HOLD_MINUTES, "minutes")
    .format("YYYY-MM-DD HH:mm:ss");

  // 1. Check if all seats exist and get seat info
  const seats = await models.Seat.findAll({
    where: {
      seat_id: { [Op.in]: seatIds },
    },
    include: [
      {
        model: models.SeatType,
        as: "seatType",
        attributes: ["seat_type_name", "price"],
      },
    ],
  });
  if (seats.length !== seatIds.length) {
    const foundSeatIds = seats.map((seat) => seat.seat_id);
    const missingSeatIds = seatIds.filter((id) => !foundSeatIds.includes(id));
    const missingSeatCodes = missingSeatIds.join(", ");
    throw new Error(
      `Seats ${missingSeatCodes} do not exist. Please refresh and try again.`
    );
  }

  // 2. Kiểm tra thêm trong ShowtimeSeat để đảm bảo không bị đặt cho showtime này
  const existingShowtimeSeats = await models.ShowtimeSeat.findAll({
    where: {
      showtime_id: movieShowtimeId,
      seat_id: { [Op.in]: seatIds },
      status: { [Op.in]: ["booked", "holded"] },
    },
    include: [
      {
        model: models.Seat,
        as: "seat",
        attributes: ["seat_code"],
      },
    ],
  });

  if (existingShowtimeSeats.length > 0) {
    const bookedSeatCodes = existingShowtimeSeats
      .map((seat) => seat.seat?.seat_code || `Seat ${seat.seat_id}`)
      .join(", ");
    throw new Error(
      `Seats ${bookedSeatCodes} have been booked before for this showtime. Please select different seats.`
    );
  }

  // 3. Hold seats using raw query for date format safety
  await sequelize.transaction(async (transaction) => {
    for (const seat of seats) {
      await sequelize.query(
        `INSERT INTO seat_hold (movie_showtime_id, seat_id, account_id, hold_time, expire_time)
         VALUES (:movieShowtimeId, :seatId, :accountId, :holdTime, :expireTime)`,
        {
          replacements: {
            movieShowtimeId,
            seatId: seat.seat_id,
            accountId,
            holdTime: now,
            expireTime: expireTime,
          },
          transaction,
        }
      );
      // KHÔNG cập nhật SEAT table nữa - chỉ sử dụng ShowtimeSeat
      // await sequelize.query(
      //   `UPDATE seat SET status = 'hold' WHERE seat_id = :seatId`,
      //   {
      //     replacements: { seatId: seat.seat_id },
      //     transaction,
      //   }
      // );

      // Insert/Update vào ShowtimeSeat (sử dụng MERGE cho SQL Server)
      await sequelize.query(
        `
        MERGE SHOWTIMESEAT AS target
        USING (SELECT :showtimeId as SHOWTIME_ID, :seatId as SEAT_ID) AS source
        ON (target.SHOWTIME_ID = source.SHOWTIME_ID AND target.SEAT_ID = source.SEAT_ID)
        WHEN MATCHED THEN
          UPDATE SET 
            STATUS = 'holded', 
            BOOKED_BY = :accountId, 
            BOOKED_AT = :bookedAt
        WHEN NOT MATCHED THEN
          INSERT (SHOWTIME_ID, SEAT_ID, STATUS, BOOKED_BY, BOOKED_AT)
          VALUES (:showtimeId, :seatId, 'holded', :accountId, :bookedAt);
      `,
        {
          replacements: {
            showtimeId: movieShowtimeId,
            seatId: seat.seat_id,
            accountId,
            bookedAt: now,
          },
          transaction,
        }
      );
    }
  });

  // 4. Return held seats and expire_time
  return seats.map((seat) => ({
    seat_id: seat.seat_id,
    seat_code: seat.seat_code,
    seat_type_name: seat.seatType.seat_type_name,
    price: Number(seat.seatType.price),
    status: "hold",
    expire_time: expireTime,
  }));
};

/**
 * Release seat back to available status (copy from selling service)
 * @param {number} seatId
 * @returns {Promise<object>}
 */
exports.releaseSeat = async (seatId) => {
  const models = require("../models");

  await sequelize.transaction(async (transaction) => {
    // Cập nhật status ghế từ 'holded' thành 'available' trong SHOWTIMESEAT
    await sequelize.query(
      `UPDATE SHOWTIMESEAT 
       SET STATUS = 'available', BOOKED_BY = NULL, BOOKED_AT = NULL
       WHERE SEAT_ID = :seatId AND STATUS = 'holded'`,
      {
        replacements: { seatId },
        transaction,
      }
    );

    // Remove from seat_hold table if exists
    await sequelize.query(`DELETE FROM seat_hold WHERE seat_id = :seatId`, {
      replacements: { seatId },
      transaction,
    });
  });

  return { seat_id: seatId, status: "available" };
};

/**
 * Lấy sơ đồ ghế (seat map) dạng 2D cho một suất chiếu (movie_showtime_id)
 * Trả về: mảng 2D các ghế, mỗi ghế gồm seat_id, seat_code, seat_type_name, price
 * Copy từ selling service
 */
exports.getSeatMapByShowtimeId = async (movieShowtimeId) => {
  const models = require("../models");
  const { Op } = require("sequelize");
  const moment = require("moment-timezone");

  // 1. Lấy cinema_room_id từ movie_showtime
  const showtime = await models.MovieShowtime.findByPk(movieShowtimeId);
  if (!showtime) throw new Error("Showtime không tồn tại");
  const cinemaRoomId = showtime.cinema_room_id;

  // 2. Lấy toàn bộ ghế thuộc cinema_room_id này (dựa vào seat_id liên tục)
  const SEATS_PER_ROOM = 146;
  const startSeatId = (cinemaRoomId - 1) * SEATS_PER_ROOM + 1;
  const endSeatId = cinemaRoomId * SEATS_PER_ROOM;

  // 3. Tự động cập nhật ghế hold hết hạn cho showtime này
  await exports.autoUpdateExpiredHoldSeatsForShowtime(movieShowtimeId);

  // 4. Lấy thông tin ghế với status từ ShowtimeSeat (nếu có) hoặc mặc định 'available'
  const seats = await sequelize.query(
    `
    SELECT
      s.SEAT_ID as seat_id, s.SEAT_CODE as seat_code, s.SEAT_TYPE_ID as seat_type_id,
      st.SEAT_TYPE_NAME as seat_type_name, st.PRICE as price,
      COALESCE(ss.STATUS, 'available') AS status,
      ss.BOOKED_BY as booked_by, ss.BOOKED_AT as booked_at
    FROM SEAT s
    LEFT JOIN SEAT_TYPE st ON s.SEAT_TYPE_ID = st.SEAT_TYPE_ID
    LEFT JOIN SHOWTIMESEAT ss ON ss.SEAT_ID = s.SEAT_ID AND ss.SHOWTIME_ID = :showtimeId
    WHERE s.SEAT_ID BETWEEN :startSeatId AND :endSeatId AND s.IS_ACTIVE = 1
    ORDER BY s.SEAT_CODE ASC
  `,
    {
      replacements: { showtimeId: movieShowtimeId, startSeatId, endSeatId },
      type: sequelize.QueryTypes.SELECT,
    }
  );

  // 5. Format datetime cho client và trả về array 1 chiều
  const seatList = seats.map((seat) => ({
    seat_id: seat.seat_id,
    seat_code: seat.seat_code,
    seat_type_name: seat.seat_type_name,
    price: Number(seat.price),
    status: seat.status,
    booked_by: seat.booked_by,
    booked_at: seat.booked_at
      ? formatVNDateTimeForClient(seat.booked_at)
      : null,
  }));

  return seatList;
};

/**
 * Cập nhật trạng thái ghế từ "hold" thành "booked" (thanh toán thành công)
 * @param {string} invoiceId - ID của hóa đơn
 * @returns {Object} Kết quả cập nhật
 */
exports.updateSeatsToBooked = async (invoiceId) => {
  const moment = require("moment-timezone");

  const updateTime = moment()
    .tz("Asia/Ho_Chi_Minh")
    .format("YYYY-MM-DD HH:mm:ss");

  console.log("🔧 updateSeatsToBooked called for invoice:", invoiceId);

  return await sequelize.transaction(async (t) => {
    // 1. Kiểm tra hóa đơn tồn tại và đang ở trạng thái pending
    const [invoice] = await sequelize.query(
      `SELECT * FROM INVOICE WHERE INVOICE_ID = :invoiceId AND STATUS = 'pending'`,
      {
        replacements: { invoiceId },
        type: sequelize.QueryTypes.SELECT,
        transaction: t,
      }
    );

    if (!invoice) {
      throw new Error("Hóa đơn không tồn tại hoặc đã được xử lý");
    }

    // 2. Lấy danh sách ghế của hóa đơn
    const seats = await sequelize.query(
      `SELECT SEAT_ID FROM INVOICE_SEAT WHERE INVOICE_ID = :invoiceId`,
      {
        replacements: { invoiceId },
        type: sequelize.QueryTypes.SELECT,
        transaction: t,
      }
    );

    if (seats.length === 0) {
      throw new Error("Không tìm thấy ghế nào trong hóa đơn");
    }

    // 3. Kiểm tra trạng thái ghế phải là "holded" trong ShowtimeSeat trước khi cập nhật
    const seatIds = seats.map((seat) => seat.SEAT_ID);
    const holdSeats = await sequelize.query(
      `SELECT SEAT_ID FROM SHOWTIMESEAT WHERE SEAT_ID IN (:seatIds) AND SHOWTIME_ID = :showtimeId AND STATUS = 'holded'`,
      {
        replacements: { seatIds, showtimeId: invoice.MOVIE_SHOWTIME_ID },
        type: sequelize.QueryTypes.SELECT,
        transaction: t,
      }
    );

    if (holdSeats.length === 0) {
      throw new Error(
        "Không có ghế nào đang ở trạng thái 'holded' để cập nhật"
      );
    }

    if (holdSeats.length !== seats.length) {
      throw new Error(
        `Chỉ có ${holdSeats.length}/${seats.length} ghế đang ở trạng thái 'holded'`
      );
    }

    // 4. Cập nhật trạng thái ghế từ "holded" → "booked" trong SHOWTIMESEAT
    for (const seat of seats) {
      // KHÔNG cập nhật SEAT table nữa - chỉ sử dụng ShowtimeSeat
      // await sequelize.query(
      //   `UPDATE SEAT SET STATUS = 'booked' WHERE SEAT_ID = :seatId AND STATUS = 'hold'`,
      //   {
      //     replacements: { seatId: seat.SEAT_ID },
      //     type: sequelize.QueryTypes.UPDATE,
      //     transaction: t,
      //   }
      // );

      // Update trong SHOWTIMESEAT - CHỈ cập nhật cho showtime cụ thể
      await sequelize.query(
        `
        UPDATE SHOWTIMESEAT 
        SET STATUS = 'booked', BOOKED_AT = :updateTime
        WHERE SEAT_ID = :seatId AND SHOWTIME_ID = :showtimeId AND STATUS = 'holded'
      `,
        {
          replacements: {
            seatId: seat.SEAT_ID,
            showtimeId: invoice.MOVIE_SHOWTIME_ID,
            updateTime,
          },
          type: sequelize.QueryTypes.UPDATE,
          transaction: t,
        }
      );
    }

    // 5. Xóa records trong seat_hold (xóa theo SEAT_ID)
    for (const seat of seats) {
      await sequelize.query(`DELETE FROM SEAT_HOLD WHERE SEAT_ID = :seatId`, {
        replacements: { seatId: seat.SEAT_ID },
        type: sequelize.QueryTypes.DELETE,
        transaction: t,
      });
    }

    return {
      success: true,
      invoice_id: invoiceId,
      total_seats: seats.length,
      message: "Tất cả ghế đã được cập nhật thành trạng thái booked",
      updated_at: updateTime,
    };
  });
};

/**
 * Cập nhật trạng thái ghế từ "hold" thành "available" (thanh toán thất bại)
 * @param {string} invoiceId - ID của hóa đơn
 * @returns {Object} Kết quả cập nhật
 */
exports.updateSeatsToAvailable = async (invoiceId) => {
  const moment = require("moment-timezone");

  const updateTime = moment()
    .tz("Asia/Ho_Chi_Minh")
    .format("YYYY-MM-DD HH:mm:ss");

  return await sequelize.transaction(async (t) => {
    // 1. Kiểm tra hóa đơn tồn tại và đang ở trạng thái pending
    const [invoice] = await sequelize.query(
      `SELECT * FROM INVOICE WHERE INVOICE_ID = :invoiceId AND STATUS = 'pending'`,
      {
        replacements: { invoiceId },
        type: sequelize.QueryTypes.SELECT,
        transaction: t,
      }
    );

    if (!invoice) {
      throw new Error("Hóa đơn không tồn tại hoặc đã được xử lý");
    }

    // 2. Lấy danh sách ghế của hóa đơn
    const seats = await sequelize.query(
      `SELECT SEAT_ID FROM INVOICE_SEAT WHERE INVOICE_ID = :invoiceId`,
      {
        replacements: { invoiceId },
        type: sequelize.QueryTypes.SELECT,
        transaction: t,
      }
    );

    if (seats.length === 0) {
      throw new Error("Không tìm thấy ghế nào trong hóa đơn");
    }

    // 3. Kiểm tra trạng thái ghế phải là "holded" trong ShowtimeSeat trước khi cập nhật
    const seatIds = seats.map((seat) => seat.SEAT_ID);
    const holdSeats = await sequelize.query(
      `SELECT SEAT_ID FROM SHOWTIMESEAT WHERE SEAT_ID IN (:seatIds) AND SHOWTIME_ID = :showtimeId AND STATUS = 'holded'`,
      {
        replacements: { seatIds, showtimeId: invoice.MOVIE_SHOWTIME_ID },
        type: sequelize.QueryTypes.SELECT,
        transaction: t,
      }
    );

    if (holdSeats.length === 0) {
      throw new Error(
        "Không có ghế nào đang ở trạng thái 'holded' để cập nhật"
      );
    }

    if (holdSeats.length !== seats.length) {
      throw new Error(
        `Chỉ có ${holdSeats.length}/${seats.length} ghế đang ở trạng thái 'holded'`
      );
    }

    // 4. Cập nhật trạng thái ghế từ "holded" → "available" trong SHOWTIMESEAT
    for (const seat of seats) {
      // KHÔNG cập nhật SEAT table nữa - chỉ sử dụng ShowtimeSeat
      // await sequelize.query(
      //   `UPDATE SEAT SET STATUS = 'available' WHERE SEAT_ID = :seatId AND STATUS = 'hold'`,
      //   {
      //     replacements: { seatId: seat.SEAT_ID },
      //     type: sequelize.QueryTypes.UPDATE,
      //     transaction: t,
      //   }
      // );

      // Update trong SHOWTIMESEAT - CHỈ cập nhật cho showtime cụ thể
      await sequelize.query(
        `
        UPDATE SHOWTIMESEAT 
        SET STATUS = 'available', BOOKED_BY = NULL, BOOKED_AT = NULL
        WHERE SEAT_ID = :seatId AND SHOWTIME_ID = :showtimeId AND STATUS = 'holded'
      `,
        {
          replacements: {
            seatId: seat.SEAT_ID,
            showtimeId: invoice.MOVIE_SHOWTIME_ID,
          },
          type: sequelize.QueryTypes.UPDATE,
          transaction: t,
        }
      );
    }

    // 5. Xóa records trong seat_hold (xóa theo SEAT_ID)
    for (const seat of seats) {
      await sequelize.query(`DELETE FROM SEAT_HOLD WHERE SEAT_ID = :seatId`, {
        replacements: { seatId: seat.SEAT_ID },
        type: sequelize.QueryTypes.DELETE,
        transaction: t,
      });
    }

    return {
      success: true,
      invoice_id: invoiceId,
      total_seats: seats.length,
      message: "Tất cả ghế đã được cập nhật thành trạng thái available",
      updated_at: updateTime,
    };
  });
};

/**
 * Cập nhật kho đồ ăn/uống (trừ số lượng)
 * @param {string} invoiceId - ID của hóa đơn
 * @returns {Object} Kết quả cập nhật
 */
exports.updateFoodDrinkInventory = async (invoiceId) => {
  const moment = require("moment-timezone");

  const updateTime = moment()
    .tz("Asia/Ho_Chi_Minh")
    .format("YYYY-MM-DD HH:mm:ss");

  return await sequelize.transaction(async (t) => {
    // 1. Kiểm tra hóa đơn tồn tại
    const [invoice] = await sequelize.query(
      `SELECT * FROM INVOICE WHERE INVOICE_ID = :invoiceId`,
      {
        replacements: { invoiceId },
        type: sequelize.QueryTypes.SELECT,
        transaction: t,
      }
    );

    if (!invoice) {
      throw new Error("Hóa đơn không tồn tại");
    }

    // 2. Lấy danh sách đồ ăn/uống của hóa đơn
    const foodDrinks = await sequelize.query(
      `SELECT FOOD_DRINK_ID, QUANTITY FROM INVOICE_FOODDRINK WHERE INVOICE_ID = :invoiceId`,
      {
        replacements: { invoiceId },
        type: sequelize.QueryTypes.SELECT,
        transaction: t,
      }
    );

    if (foodDrinks.length === 0) {
      return {
        success: true,
        invoice_id: invoiceId,
        message: "Không có đồ ăn/uống nào trong hóa đơn",
        updated_at: updateTime,
      };
    }

    // 3. Cập nhật kho (trừ số lượng)
    for (const item of foodDrinks) {
      await sequelize.query(
        `UPDATE FOOD_DRINK SET QUANTITY = QUANTITY - :quantity WHERE FOOD_DRINK_ID = :foodDrinkId AND QUANTITY >= :quantity`,
        {
          replacements: {
            quantity: item.QUANTITY,
            foodDrinkId: item.FOOD_DRINK_ID,
          },
          type: sequelize.QueryTypes.UPDATE,
          transaction: t,
        }
      );
    }

    return {
      success: true,
      invoice_id: invoiceId,
      total_items: foodDrinks.length,
      message: "Đã cập nhật kho đồ ăn/uống thành công",
      updated_at: updateTime,
    };
  });
};

/**
 * Ghi log điểm thưởng (cộng điểm và sử dụng điểm)
 * @param {string} invoiceId - ID của hóa đơn
 * @returns {Object} Kết quả ghi log
 */
exports.logScoreTransaction = async (invoiceId) => {
  const moment = require("moment-timezone");

  const logTime = moment().tz("Asia/Ho_Chi_Minh").format("YYYY-MM-DD HH:mm:ss");

  return await sequelize.transaction(async (t) => {
    // 1. Kiểm tra hóa đơn tồn tại
    const [invoice] = await sequelize.query(
      `SELECT * FROM INVOICE WHERE INVOICE_ID = :invoiceId`,
      {
        replacements: { invoiceId },
        type: sequelize.QueryTypes.SELECT,
        transaction: t,
      }
    );

    if (!invoice) {
      throw new Error("Hóa đơn không tồn tại");
    }

    const logs = [];

    // 2. Ghi log sử dụng điểm (nếu có)
    if (invoice.USE_SCORE > 0) {
      await sequelize.query(
        `INSERT INTO SCORE_LOG (ACCOUNT_ID, INVOICE_ID, ACTION_TYPE, SCORE, TIMESTAMP)
         VALUES (:accountId, :invoiceId, 'use', :score, :timestamp)`,
        {
          replacements: {
            accountId: invoice.ACCOUNT_ID,
            invoiceId,
            score: -invoice.USE_SCORE, // Số âm vì đang sử dụng
            timestamp: logTime,
          },
          type: sequelize.QueryTypes.INSERT,
          transaction: t,
        }
      );
      logs.push(`Đã ghi log sử dụng ${invoice.USE_SCORE} điểm`);
    }

    // 3. Ghi log cộng điểm (nếu có)
    if (invoice.ADD_SCORE > 0) {
      await sequelize.query(
        `INSERT INTO SCORE_LOG (ACCOUNT_ID, INVOICE_ID, ACTION_TYPE, SCORE, TIMESTAMP)
         VALUES (:accountId, :invoiceId, 'earn', :score, :timestamp)`,
        {
          replacements: {
            accountId: invoice.ACCOUNT_ID,
            invoiceId,
            score: invoice.ADD_SCORE, // Số dương vì đang cộng
            timestamp: logTime,
          },
          type: sequelize.QueryTypes.INSERT,
          transaction: t,
        }
      );
      logs.push(`Đã ghi log cộng ${invoice.ADD_SCORE} điểm`);
    }

    // 4. Cập nhật điểm trong bảng ACCOUNT
    if (invoice.ADD_SCORE > 0 || invoice.USE_SCORE > 0) {
      const scoreChange = invoice.ADD_SCORE - invoice.USE_SCORE;
      await sequelize.query(
        `UPDATE ACCOUNT SET SCORE = SCORE + :scoreChange WHERE ACCOUNT_ID = :accountId`,
        {
          replacements: {
            scoreChange,
            accountId: invoice.ACCOUNT_ID,
          },
          type: sequelize.QueryTypes.UPDATE,
          transaction: t,
        }
      );
    }

    return {
      success: true,
      invoice_id: invoiceId,
      account_id: invoice.ACCOUNT_ID,
      use_score: invoice.USE_SCORE,
      add_score: invoice.ADD_SCORE,
      logs: logs,
      message:
        logs.length > 0 ? logs.join(", ") : "Không có giao dịch điểm nào",
      created_at: logTime,
    };
  });
};

// Hàm confirmPayment đã được xóa vì không cần thiết
// Thay vào đó sử dụng các API riêng biệt:
// - updateSeatsToBooked: cập nhật ghế thành booked
// - updateFoodDrinkInventory: cập nhật kho đồ ăn/uống
// - updateInvoiceStatus: cập nhật status invoice
// - logScoreTransaction: ghi log điểm thưởng

/**
 * Cập nhật status cho invoice
 * @param {string} invoiceId - ID của hóa đơn
 * @param {string} status - Status mới (paid hoặc failed)
 * @returns {Object} Kết quả cập nhật
 */
exports.updateInvoiceStatus = async (invoiceId, status) => {
  const moment = require("moment-timezone");

  const updateTime = moment()
    .tz("Asia/Ho_Chi_Minh")
    .format("YYYY-MM-DD HH:mm:ss");

  return await sequelize.transaction(async (t) => {
    // 1. Kiểm tra hóa đơn tồn tại và đang ở trạng thái pending
    const [invoice] = await sequelize.query(
      `SELECT * FROM INVOICE WHERE INVOICE_ID = :invoiceId AND STATUS = 'pending'`,
      {
        replacements: { invoiceId },
        type: sequelize.QueryTypes.SELECT,
        transaction: t,
      }
    );

    if (!invoice) {
      throw new Error("Hóa đơn không tồn tại hoặc đã được xử lý");
    }

    // 2. Cập nhật status
    await sequelize.query(
      `UPDATE INVOICE SET STATUS = :status WHERE INVOICE_ID = :invoiceId`,
      {
        replacements: { status, invoiceId },
        type: sequelize.QueryTypes.UPDATE,
        transaction: t,
      }
    );

    return {
      success: true,
      invoice_id: invoiceId,
      old_status: "pending",
      new_status: status,
      message: `Đã cập nhật status từ 'pending' thành '${status}'`,
      updated_at: updateTime,
    };
  });
};

/**
 * Tự động cập nhật ghế thành available sau khi phim kết thúc
 * @param {string} movieShowtimeId - ID của suất chiếu phim
 * @returns {Object} Kết quả cập nhật
 */
exports.autoUpdateSeatsAfterMovieEnd = async (movieShowtimeId) => {
  const moment = require("moment-timezone");

  const updateTime = moment()
    .tz("Asia/Ho_Chi_Minh")
    .format("YYYY-MM-DD HH:mm:ss");

  return await sequelize.transaction(async (t) => {
    // 1. Kiểm tra suất chiếu tồn tại và đã kết thúc
    const [showtime] = await sequelize.query(
      `SELECT * FROM MOVIE_SHOWTIME WHERE MOVIE_SHOWTIME_ID = :movieShowtimeId`,
      {
        replacements: { movieShowtimeId },
        type: sequelize.QueryTypes.SELECT,
        transaction: t,
      }
    );

    if (!showtime) {
      throw new Error("Suất chiếu không tồn tại");
    }

    // 2. Lấy tất cả ghế đã đặt cho suất chiếu này
    const bookedSeats = await sequelize.query(
      `SELECT s.SEAT_ID, s.SEAT_CODE 
       FROM SEAT s 
       INNER JOIN INVOICE_SEAT is2 ON s.SEAT_ID = is2.SEAT_ID 
       INNER JOIN INVOICE i ON is2.INVOICE_ID = i.INVOICE_ID 
       WHERE i.MOVIE_SHOWTIME_ID = :movieShowtimeId AND s.STATUS = 'booked'`,
      {
        replacements: { movieShowtimeId },
        type: sequelize.QueryTypes.SELECT,
        transaction: t,
      }
    );

    if (bookedSeats.length === 0) {
      return {
        success: true,
        movie_showtime_id: movieShowtimeId,
        message: "Không có ghế nào cần cập nhật",
        updated_at: updateTime,
      };
    }

    // 3. Cập nhật trạng thái ghế từ "booked" → "available"
    let updatedSeats = 0;
    for (const seat of bookedSeats) {
      const [result] = await sequelize.query(
        `UPDATE SEAT SET STATUS = 'available' WHERE SEAT_ID = :seatId AND STATUS = 'booked'`,
        {
          replacements: { seatId: seat.SEAT_ID },
          type: sequelize.QueryTypes.UPDATE,
          transaction: t,
        }
      );
      if (result[1] > 0) {
        updatedSeats++;
      }
    }

    // 4. Ghi log tự động cập nhật
    // await sequelize.query(
    //   `INSERT INTO SYSTEM_LOG (ACTION, DESCRIPTION, CREATED_AT)
    //    VALUES ('auto_update_seats', 'Tự động cập nhật ${updatedSeats} ghế sau khi phim kết thúc - Showtime: ${movieShowtimeId}', :updateTime)`,
    //   {
    //     replacements: { updateTime },
    //     type: sequelize.QueryTypes.INSERT,
    //     transaction: t,
    //   }
    // );

    return {
      success: true,
      movie_showtime_id: movieShowtimeId,
      updated_seats: updatedSeats,
      total_seats: bookedSeats.length,
      message: `Đã tự động cập nhật ${updatedSeats}/${bookedSeats.length} ghế sau khi phim kết thúc`,
      updated_at: updateTime,
    };
  });
};

/**
 * Tự động cập nhật ghế hold hết hạn cho một showtime cụ thể (sau 15 phút)
 * @param {number} movieShowtimeId - ID của suất chiếu
 * @returns {Object} Kết quả cập nhật
 */
exports.autoUpdateExpiredHoldSeatsForShowtime = async (movieShowtimeId) => {
  const moment = require("moment-timezone");
  const currentTime = moment()
    .tz("Asia/Ho_Chi_Minh")
    .format("YYYY-MM-DD HH:mm:ss");

  return await sequelize.transaction(async (t) => {
    // 1. Lấy tất cả ghế hold đã hết hạn cho showtime này
    const expiredSeats = await sequelize.query(
      `SELECT sh.SEAT_ID, sh.ACCOUNT_ID, sh.MOVIE_SHOWTIME_ID, sh.EXPIRE_TIME
       FROM SEAT_HOLD sh
       WHERE sh.MOVIE_SHOWTIME_ID = :movieShowtimeId AND sh.EXPIRE_TIME < :currentTime`,
      {
        replacements: { movieShowtimeId, currentTime },
        type: sequelize.QueryTypes.SELECT,
        transaction: t,
      }
    );

    if (expiredSeats.length === 0) {
      return {
        success: true,
        updated_seats: 0,
        total_expired: 0,
        message: "Không có ghế hold nào hết hạn cho showtime này",
      };
    }

    // 2. Cập nhật trạng thái ghế từ "holded" → "available" trong SHOWTIMESEAT
    let updatedSeats = 0;
    for (const seat of expiredSeats) {
      const [updateResult] = await sequelize.query(
        `
        UPDATE SHOWTIMESEAT 
        SET STATUS = 'available', BOOKED_BY = NULL, BOOKED_AT = NULL
        WHERE SEAT_ID = :seatId AND SHOWTIME_ID = :showtimeId AND STATUS = 'holded'
      `,
        {
          replacements: {
            seatId: seat.SEAT_ID,
            showtimeId: seat.MOVIE_SHOWTIME_ID,
          },
          type: sequelize.QueryTypes.UPDATE,
          transaction: t,
        }
      );

      if (updateResult[1] > 0) {
        updatedSeats++;
      }
    }

    // 3. Xóa records trong seat_hold đã hết hạn cho showtime này
    await sequelize.query(
      `DELETE FROM SEAT_HOLD 
       WHERE MOVIE_SHOWTIME_ID = :movieShowtimeId AND EXPIRE_TIME < :currentTime`,
      {
        replacements: { movieShowtimeId, currentTime },
        type: sequelize.QueryTypes.DELETE,
        transaction: t,
      }
    );

    return {
      success: true,
      updated_seats: updatedSeats,
      total_expired: expiredSeats.length,
      message: `Đã tự động cập nhật ${updatedSeats}/${expiredSeats.length} ghế hold hết hạn cho showtime ${movieShowtimeId}`,
    };
  });
};

/**
 * Tự động cập nhật invoice pending quá 15 phút thành failed
 * @returns {Object} Kết quả cập nhật
 */
exports.autoUpdateExpiredPendingInvoices = async () => {
  const moment = require("moment-timezone");
  const currentTime = moment()
    .tz("Asia/Ho_Chi_Minh")
    .format("YYYY-MM-DD HH:mm:ss");
  const expiredTime = moment()
    .tz("Asia/Ho_Chi_Minh")
    .subtract(15, "minutes")
    .format("YYYY-MM-DD HH:mm:ss");

  return await sequelize.transaction(async (t) => {
    // 1. Lấy tất cả invoice pending quá 15 phút
    const expiredInvoices = await sequelize.query(
      `SELECT INVOICE_ID, ACCOUNT_ID, MOVIE_SHOWTIME_ID, CREATED_AT
       FROM INVOICE 
       WHERE STATUS = 'pending' 
         AND CREATED_AT < :expiredTime`,
      {
        replacements: { expiredTime },
        type: sequelize.QueryTypes.SELECT,
        transaction: t,
      }
    );

    if (expiredInvoices.length === 0) {
      return {
        success: true,
        updated_invoices: 0,
        total_expired: 0,
        message: "Không có invoice pending nào quá 15 phút",
      };
    }

    // 2. Cập nhật status invoice từ "pending" → "failed"
    let updatedInvoices = 0;
    for (const invoice of expiredInvoices) {
      await sequelize.query(
        `UPDATE INVOICE SET STATUS = 'failed' WHERE INVOICE_ID = :invoiceId`,
        {
          replacements: { invoiceId: invoice.INVOICE_ID },
          type: sequelize.QueryTypes.UPDATE,
          transaction: t,
        }
      );
      updatedInvoices++;
    }

    // 3. Cập nhật trạng thái ghế từ "holded" → "available" cho các invoice đã hết hạn
    let updatedSeats = 0;
    for (const invoice of expiredInvoices) {
      // Lấy danh sách ghế của invoice
      const seats = await sequelize.query(
        `SELECT SEAT_ID FROM INVOICE_SEAT WHERE INVOICE_ID = :invoiceId`,
        {
          replacements: { invoiceId: invoice.INVOICE_ID },
          type: sequelize.QueryTypes.SELECT,
          transaction: t,
        }
      );

      // Cập nhật trạng thái ghế
      for (const seat of seats) {
        await sequelize.query(
          `UPDATE SHOWTIMESEAT 
           SET STATUS = 'available', BOOKED_BY = NULL, BOOKED_AT = NULL
           WHERE SEAT_ID = :seatId AND SHOWTIME_ID = :showtimeId AND STATUS = 'holded'`,
          {
            replacements: {
              seatId: seat.SEAT_ID,
              showtimeId: invoice.MOVIE_SHOWTIME_ID,
            },
            type: sequelize.QueryTypes.UPDATE,
            transaction: t,
          }
        );
        updatedSeats++;
      }

      // Xóa records trong seat_hold
      await sequelize.query(
        `DELETE FROM SEAT_HOLD 
         WHERE MOVIE_SHOWTIME_ID = :movieShowtimeId`,
        {
          replacements: { movieShowtimeId: invoice.MOVIE_SHOWTIME_ID },
          type: sequelize.QueryTypes.DELETE,
          transaction: t,
        }
      );
    }

    return {
      success: true,
      updated_invoices: updatedInvoices,
      updated_seats: updatedSeats,
      total_expired: expiredInvoices.length,
      message: `Đã tự động cập nhật ${updatedInvoices} invoice và ${updatedSeats} ghế quá 15 phút`,
    };
  });
};

/**
 * Tự động cập nhật ghế hold hết hạn (sau 15 phút) cho tất cả showtime
 * @returns {Object} Kết quả cập nhật
 */
exports.autoUpdateExpiredHoldSeats = async () => {
  const moment = require("moment-timezone");

  const updateTime = moment()
    .tz("Asia/Ho_Chi_Minh")
    .format("YYYY-MM-DD HH:mm:ss");
  const currentTime = moment()
    .tz("Asia/Ho_Chi_Minh")
    .format("YYYY-MM-DD HH:mm:ss");

  return await sequelize.transaction(async (t) => {
    // 1. Lấy tất cả ghế hold đã hết hạn
    const expiredSeats = await sequelize.query(
      `SELECT sh.SEAT_ID, sh.ACCOUNT_ID, sh.MOVIE_SHOWTIME_ID, sh.EXPIRE_TIME
       FROM SEAT_HOLD sh
       WHERE sh.EXPIRE_TIME < :currentTime`,
      {
        replacements: { currentTime },
        type: sequelize.QueryTypes.SELECT,
        transaction: t,
      }
    );

    if (expiredSeats.length === 0) {
      return {
        success: true,
        updated_seats: 0,
        total_expired: 0,
        message: "Không có ghế hold nào hết hạn",
        updated_at: updateTime,
      };
    }

    // 2. Cập nhật trạng thái ghế từ "hold" → "available" trong cả SEAT và SHOWTIMESEAT
    let updatedSeats = 0;
    for (const seat of expiredSeats) {
      // KHÔNG cập nhật SEAT table nữa - chỉ sử dụng ShowtimeSeat
      // const [result] = await sequelize.query(
      //   `UPDATE SEAT SET STATUS = 'available' WHERE SEAT_ID = :seatId AND STATUS = 'hold'`,
      //   {
      //     replacements: { seatId: seat.SEAT_ID },
      //     type: sequelize.QueryTypes.UPDATE,
      //     transaction: t,
      //   }
      // );

      // Update trong SHOWTIMESEAT - CHỈ cập nhật cho showtime cụ thể
      const [updateResult] = await sequelize.query(
        `
        UPDATE SHOWTIMESEAT 
        SET STATUS = 'available', BOOKED_BY = NULL, BOOKED_AT = NULL
        WHERE SEAT_ID = :seatId AND SHOWTIME_ID = :showtimeId AND STATUS = 'holded'
      `,
        {
          replacements: {
            seatId: seat.SEAT_ID,
            showtimeId: seat.MOVIE_SHOWTIME_ID,
          },
          type: sequelize.QueryTypes.UPDATE,
          transaction: t,
        }
      );

      if (updateResult[1] > 0) {
        updatedSeats++;
      }
    }

    // 3. Xóa records trong seat_hold đã hết hạn
    await sequelize.query(
      `DELETE FROM SEAT_HOLD WHERE EXPIRE_TIME < :currentTime`,
      {
        replacements: { currentTime },
        type: sequelize.QueryTypes.DELETE,
        transaction: t,
      }
    );

    return {
      success: true,
      updated_seats: updatedSeats,
      total_expired: expiredSeats.length,
      message: `Đã tự động cập nhật ${updatedSeats}/${expiredSeats.length} ghế hold hết hạn`,
      updated_at: updateTime,
    };
  });
};

/**
 * Lấy thông tin chi tiết của invoice để hiển thị trên trang thanh toán thành công
 * @param {string} invoiceId - ID của hóa đơn
 * @returns {Object} Thông tin chi tiết invoice
 */
exports.getInvoiceDetails = async (invoiceId) => {
  return await sequelize.transaction(async (t) => {
    // 1. Lấy thông tin cơ bản của invoice
    const [invoice] = await sequelize.query(
      `SELECT 
        i.INVOICE_ID,
        i.ACCOUNT_ID,
        i.BOOKING_DATE,
        i.TOTAL_AMOUNT,
        i.USE_SCORE,
        i.ADD_SCORE,
        i.PROMOTION_ID,
        i.PAYMENT_METHOD,
        i.MOVIE_ID,
        i.MOVIE_SHOWTIME_ID,
        i.STATUS,
        i.CREATED_AT,
        i.PAYMENT_URL,
        a.FULL_NAME as customer_name,
        a.EMAIL as customer_email,
        a.PHONE_NUMBER as customer_phone
       FROM INVOICE i
       LEFT JOIN ACCOUNT a ON i.ACCOUNT_ID = a.ACCOUNT_ID
       WHERE i.INVOICE_ID = :invoiceId`,
      {
        replacements: { invoiceId },
        type: sequelize.QueryTypes.SELECT,
        transaction: t,
      }
    );

    if (!invoice) {
      throw new Error("Hóa đơn không tồn tại");
    }

    // 2. Lấy thông tin phim
    const [movie] = await sequelize.query(
      `SELECT 
        m.MOVIE_ID,
        m.MOVIE_NAME_ENGLISH,
        m.DIRECTOR,
        m.ACTOR,
        m.CONTENT,
        m.FROM_DATE,
        m.TO_DATE,
        m.TRAILER_URL,
        m.POSTER_URL,
        m.BANNER_URL,
        m.RATING,
        m.DURATION,
        m.AGE_RATING,
        m.STATUS,
        mv.VERSION_NAME,
        pc.COMPANY_NAME
       FROM MOVIE m
       LEFT JOIN MOVIE_VERSION mv ON m.VERSION_ID = mv.VERSION_ID
       LEFT JOIN PRODUCTION_COMPANY pc ON m.COMPANY_ID = pc.COMPANY_ID
       WHERE m.MOVIE_ID = :movieId`,
      {
        replacements: { movieId: invoice.MOVIE_ID },
        type: sequelize.QueryTypes.SELECT,
        transaction: t,
      }
    );

    // 3. Lấy thông tin suất chiếu và rạp chiếu
    const [showtime] = await sequelize.query(
      `SELECT 
        ms.MOVIE_SHOWTIME_ID,
        ms.MOVIE_ID,
        ms.CINEMA_ROOM_ID,
        ms.START_TIME,
        ms.END_TIME,
        cr.CINEMA_ROOM_NAME as ROOM_NAME,
        cr.CINEMA_ROOM_ID as CAPACITY,
        'Standard' as ROOM_TYPE
       FROM MOVIE_SHOWTIME ms
       LEFT JOIN CINEMA_ROOM cr ON ms.CINEMA_ROOM_ID = cr.CINEMA_ROOM_ID
       WHERE ms.MOVIE_SHOWTIME_ID = :movieShowtimeId`,
      {
        replacements: { movieShowtimeId: invoice.MOVIE_SHOWTIME_ID },
        type: sequelize.QueryTypes.SELECT,
        transaction: t,
      }
    );

    // 4. Lấy danh sách ghế ngồi
    const seats = await sequelize.query(
      `SELECT 
        s.SEAT_ID,
        s.SEAT_CODE,
        s.SEAT_TYPE_ID,
        s.STATUS,
        st.SEAT_TYPE_NAME,
        st.PRICE
       FROM INVOICE_SEAT is2
       LEFT JOIN SEAT s ON is2.SEAT_ID = s.SEAT_ID
       LEFT JOIN SEAT_TYPE st ON s.SEAT_TYPE_ID = st.SEAT_TYPE_ID
       WHERE is2.INVOICE_ID = :invoiceId`,
      {
        replacements: { invoiceId },
        type: sequelize.QueryTypes.SELECT,
        transaction: t,
      }
    );

    // 5. Lấy danh sách đồ ăn/đồ uống
    const foodDrinks = await sequelize.query(
      `SELECT 
        ifd.FOOD_DRINK_ID,
        ifd.QUANTITY,
        fd.FOOD_DRINK_NAME,
        fd.FOOD_DRINK_NAME as DESCRIPTION,
        fd.PRICE,
        fd.FOOD_DRINK_URL as IMAGE_URL,
        fd.TYPE as CATEGORY
       FROM INVOICE_FOODDRINK ifd
       LEFT JOIN FOOD_DRINK fd ON ifd.FOOD_DRINK_ID = fd.FOOD_DRINK_ID
       WHERE ifd.INVOICE_ID = :invoiceId`,
      {
        replacements: { invoiceId },
        type: sequelize.QueryTypes.SELECT,
        transaction: t,
      }
    );

    // 6. Lấy thông tin khuyến mãi (nếu có)
    let promotion = null;
    if (invoice.PROMOTION_ID) {
      [promotion] = await sequelize.query(
        `SELECT 
          PROMOTION_ID,
          TITLE as PROMOTION_NAME,
          DETAIL as DESCRIPTION,
          DISCOUNT_LEVEL as DISCOUNT_PERCENT,
          DISCOUNT_LEVEL as DISCOUNT_AMOUNT,
          0 as MIN_AMOUNT,
          0 as MAX_DISCOUNT,
          START_TIME as START_DATE,
          END_TIME as END_DATE
         FROM PROMOTION
         WHERE PROMOTION_ID = :promotionId`,
        {
          replacements: { promotionId: invoice.PROMOTION_ID },
          type: sequelize.QueryTypes.SELECT,
          transaction: t,
        }
      );
    }

    // 7. Lấy thể loại phim
    const genres = await sequelize.query(
      `SELECT 
        g.GENRES_ID,
        g.GENRES_NAME
       FROM MOVIE_GENRES mg
       LEFT JOIN GENRES g ON mg.GENRES_ID = g.GENRES_ID
       WHERE mg.MOVIE_ID = :movieId`,
      {
        replacements: { movieId: invoice.MOVIE_ID },
        type: sequelize.QueryTypes.SELECT,
        transaction: t,
      }
    );

    // 8. Tính toán tổng tiền ghế và đồ ăn
    const totalSeatPrice = seats.reduce(
      (sum, seat) => sum + Number(seat.PRICE),
      0
    );
    const totalFoodDrinkPrice = foodDrinks.reduce(
      (sum, item) => sum + Number(item.PRICE) * item.QUANTITY,
      0
    );

    // 9. Format datetime cho client
    const formattedInvoice = {
      ...invoice,
      BOOKING_DATE: formatVNDateTimeForClient(invoice.BOOKING_DATE),
      CREATED_AT: formatVNDateTimeForClient(invoice.CREATED_AT),
    };

    const formattedShowtime = {
      ...showtime,
      START_TIME: formatVNDateTimeForClient(showtime.START_TIME),
      END_TIME: formatVNDateTimeForClient(showtime.END_TIME),
    };

    const formattedMovie = {
      ...movie,
      FROM_DATE: movie.FROM_DATE
        ? formatVNDateTimeForClient(movie.FROM_DATE)
        : null,
      TO_DATE: movie.TO_DATE ? formatVNDateTimeForClient(movie.TO_DATE) : null,
    };

    return {
      invoice: formattedInvoice,
      movie: formattedMovie,
      showtime: formattedShowtime,
      seats: seats.map((seat) => ({
        ...seat,
        PRICE: Number(seat.PRICE),
      })),
      food_drinks: foodDrinks.map((item) => ({
        ...item,
        PRICE: Number(item.PRICE),
        TOTAL_PRICE: Number(item.PRICE) * item.QUANTITY,
      })),
      promotion,
      genres,
      summary: {
        total_seat_price: totalSeatPrice,
        total_food_drink_price: totalFoodDrinkPrice,
        subtotal: totalSeatPrice + totalFoodDrinkPrice,
        discount_amount: promotion ? promotion.DISCOUNT_AMOUNT || 0 : 0,
        score_used: invoice.USE_SCORE || 0,
        score_earned: invoice.ADD_SCORE || 0,
        final_amount: Number(invoice.TOTAL_AMOUNT),
        total_seats: seats.length,
        total_food_drink_items: foodDrinks.length,
      },
    };
  });
};

/**
 * Lấy danh sách tất cả hóa đơn (có phân trang)
 * @param {object} queryOptions - Tùy chọn phân trang { page, limit }
 * @returns {Promise<object>}
 */
exports.getAllInvoices = async (queryOptions = {}) => {
  const page = parseInt(queryOptions.page, 10) || 1;
  const limit = parseInt(queryOptions.limit, 10) || 10;
  const offset = (page - 1) * limit;

  const countQuery = `SELECT COUNT(*) as total FROM INVOICE`;
  const [countResult] = await sequelize.query(countQuery, {
    type: sequelize.QueryTypes.SELECT,
  });
  const totalItems = countResult.total;

  const dataQuery = `
    SELECT
      i.INVOICE_ID,
      i.ACCOUNT_ID,
      i.BOOKING_DATE,
      i.TOTAL_AMOUNT,
      i.USE_SCORE,
      i.ADD_SCORE,
      i.PROMOTION_ID,
      i.PAYMENT_METHOD,
      i.CREATED_AT,
      i.MOVIE_ID,
      i.MOVIE_SHOWTIME_ID,
      i.STATUS,
      a.FULL_NAME as customer_name,
      m.MOVIE_NAME_ENGLISH as movie_name
    FROM INVOICE i
    LEFT JOIN ACCOUNT a ON i.ACCOUNT_ID = a.ACCOUNT_ID
    LEFT JOIN MOVIE m ON i.MOVIE_ID = m.MOVIE_ID
    ORDER BY i.BOOKING_DATE DESC
    OFFSET :offset ROWS FETCH NEXT :limit ROWS ONLY
  `;

  const invoices = await sequelize.query(dataQuery, {
    replacements: { offset, limit },
    type: sequelize.QueryTypes.SELECT,
  });

  const formattedInvoices = invoices.map((invoice) => ({
    ...invoice,
    BOOKING_DATE: formatVNDateTimeForClient(invoice.BOOKING_DATE),
    CREATED_AT: formatVNDateTimeForClient(invoice.CREATED_AT),
  }));

  return {
    totalItems,
    totalPages: Math.ceil(totalItems / limit),
    currentPage: page,
    invoices: formattedInvoices,
  };
};

/**
 * Lấy danh sách tất cả hóa đơn của một tài khoản (có phân trang)
 * @param {string} accountId - ID của tài khoản
 * @param {object} queryOptions - Tùy chọn phân trang { page, limit }
 * @returns {Promise<object>}
 */
exports.getInvoicesByAccountId = async (accountId, queryOptions = {}) => {
  const page = parseInt(queryOptions.page, 10) || 1;
  const limit = parseInt(queryOptions.limit, 10) || 10;
  const offset = (page - 1) * limit;

  const countQuery = `SELECT COUNT(*) as total FROM INVOICE WHERE ACCOUNT_ID = :accountId`;
  const [countResult] = await sequelize.query(countQuery, {
    replacements: { accountId },
    type: sequelize.QueryTypes.SELECT,
  });
  const totalItems = countResult.total;

  const dataQuery = `
    SELECT
      i.INVOICE_ID,
      i.BOOKING_DATE,
      i.TOTAL_AMOUNT,
      i.USE_SCORE,
      i.ADD_SCORE,
      i.PROMOTION_ID,
      i.PAYMENT_METHOD,
      i.CREATED_AT,
      i.MOVIE_ID,
      i.MOVIE_SHOWTIME_ID,
      i.STATUS,
      m.MOVIE_NAME_ENGLISH as movie_name,
      m.POSTER_URL as movie_poster
    FROM INVOICE i
    LEFT JOIN MOVIE m ON i.MOVIE_ID = m.MOVIE_ID
    WHERE i.ACCOUNT_ID = :accountId
    ORDER BY i.BOOKING_DATE DESC
    OFFSET :offset ROWS FETCH NEXT :limit ROWS ONLY
  `;

  const invoices = await sequelize.query(dataQuery, {
    replacements: { accountId, offset, limit },
    type: sequelize.QueryTypes.SELECT,
  });

  const formattedInvoices = invoices.map((invoice) => ({
    ...invoice,
    BOOKING_DATE: formatVNDateTimeForClient(invoice.BOOKING_DATE),
    CREATED_AT: formatVNDateTimeForClient(invoice.CREATED_AT),
  }));

  return {
    totalItems,
    totalPages: Math.ceil(totalItems / limit),
    currentPage: page,
    invoices: formattedInvoices,
  };
};

/**
 * Lấy thông tin invoice theo ID
 * @param {string} invoiceId - ID của hóa đơn
 * @returns {Promise<Object|null>} Thông tin invoice hoặc null
 */
exports.getInvoiceById = async (invoiceId) => {
  try {
    const [invoice] = await sequelize.query(
      `SELECT 
        i.INVOICE_ID,
        i.ACCOUNT_ID,
        i.BOOKING_DATE,
        i.TOTAL_AMOUNT,
        i.USE_SCORE,
        i.ADD_SCORE,
        i.PROMOTION_ID,
        i.PAYMENT_METHOD,
        i.MOVIE_ID,
        i.MOVIE_SHOWTIME_ID,
        i.STATUS,
        i.CREATED_AT,
        i.PAYMENT_URL,
        a.FULL_NAME as customer_name,
        a.EMAIL as customer_email,
        a.PHONE_NUMBER as customer_phone
       FROM INVOICE i
       LEFT JOIN ACCOUNT a ON i.ACCOUNT_ID = a.ACCOUNT_ID
       WHERE i.INVOICE_ID = :invoiceId`,
      {
        replacements: { invoiceId },
        type: sequelize.QueryTypes.SELECT,
      }
    );

    return invoice || null;
  } catch (error) {
    console.error("Error in getInvoiceById:", error);
    throw error;
  }
};
