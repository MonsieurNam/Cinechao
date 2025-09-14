const moment = require("moment-timezone");
const VIETNAM_TIMEZONE = "Asia/Ho_Chi_Minh";
const { Movie, MovieShowtime, CinemaRoom } = require("../models");
const { Op } = require("sequelize");
const {
  formatDateTimeForClient,
  createDateRange,
  parseClientDate,
  parseClientDateTime,
} = require("../utils/dateTimeUtils");
const { sequelize } = require("../config/database");
const { QueryTypes } = require("sequelize");
const {
  toVNDateTimeString,
  formatVNDateTimeForClient,
  calculateEndTime,
} = require("../utils/vnDateTime");

const getAllMovies = async () => {
  try {
    const movies = await Movie.findAll({
      attributes: [
        "movie_id",
        "movie_name_english",
        "poster_url",
        "duration",
        "age_rating",
      ],
      order: [["movie_name_english", "ASC"]],
    });
    return movies.map((m) => ({
      movie_id: m.movie_id,
      movie_name_english: m.movie_name_english,
      poster_url: m.poster_url,
      duration: m.duration,
      age_rating: m.age_rating,
    }));
  } catch (error) {
    console.error("[BookingService][getAllMovies]", error);
    throw error;
  }
};

const getMovieDetails = async (movieId) => {
  // Lấy thông tin phim
  const movie = await Movie.findByPk(movieId, {
    attributes: [
      "movie_id",
      "movie_name_english",
      "poster_url",
      "from_date",
      "to_date",
      "banner_url",
      "trailer_url",
      "director",
      "actor",
      "content",
      "rating",
      "duration",
      "company_id",
      "version_id",
      "age_rating",
    ],
  });
  if (!movie) return null;

  // Import models đúng cách
  const models = require("../models");

  // Lấy genres
  const movieGenres = await models.MovieGenres.findAll({
    where: { movie_id: movieId },
    attributes: ["genres_id"],
  });
  const genresIds = movieGenres.map((g) => g.genres_id);
  let genres = [];
  if (genresIds.length > 0) {
    genres = (
      await models.Genres.findAll({ where: { genresId: genresIds } })
    ).map((g) => g.genresName);
  }

  // Lấy tên công ty sản xuất
  let product_company_name = null;
  if (movie.company_id) {
    const company = await models.ProductionCompany.findByPk(movie.company_id);
    if (company) product_company_name = company.company_name;
  }

  // Lấy tên version
  let version_name = null;
  if (movie.version_id) {
    const version = await models.MovieVersion.findByPk(movie.version_id);
    if (version) version_name = version.version_name;
  }

  return {
    movie_id: movie.movie_id,
    movie_name_english: movie.movie_name_english,
    poster_url: movie.poster_url,
    from_date: movie.from_date,
    to_date: movie.to_date,
    banner_url: movie.banner_url,
    trailer_url: movie.trailer_url,
    director: movie.director,
    actor: movie.actor,
    content: movie.content,
    rating: movie.rating,
    duration: movie.duration,
    age_rating: movie.age_rating,
    genres,
    product_company_name,
    version_name,
  };
};

const getShowtimesByMovieToday = async (movieId) => {
  const moment = require("moment-timezone");
  const now = moment().tz("Asia/Ho_Chi_Minh");
  const currentTime = now.format("YYYY-MM-DD HH:mm:ss");
  const today = now.format("YYYY-MM-DD");

  const results = await sequelize.query(
    `SELECT MOVIE_SHOWTIME_ID as movie_showtime_id, CINEMA_ROOM_ID as cinema_room_id,
            CONVERT(varchar, START_TIME, 120) as start_time
     FROM movie_showtime
     WHERE MOVIE_ID = :movieId
       AND start_time >= :currentTime
       AND CONVERT(date, START_TIME) = :today
     ORDER BY START_TIME ASC`,
    {
      replacements: { movieId, currentTime, today },
      type: QueryTypes.SELECT,
    }
  );

  if (!results || results.length === 0) return [];
  return results.map((st) => ({
    movie_showtime_id: st.movie_showtime_id,
    cinema_room_id: st.cinema_room_id,
    start_time: formatDateTimeForClient(st.start_time),
  }));
};

const getSeatMapByShowtimeId = async (movieShowtimeId) => {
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

  // 3. Xử lý tự động cập nhật lại status ghế nếu hold đã hết hạn (dùng raw query)
  const nowStr = moment().tz("Asia/Ho_Chi_Minh").format("YYYY-MM-DD HH:mm:ss");

  // Update status ghế về 'available' nếu hold đã hết hạn
  await sequelize.query(
    `UPDATE seat
     SET status = 'available'
     WHERE seat_id IN (
       SELECT seat_id FROM seat_hold
       WHERE movie_showtime_id = :movieShowtimeId
         AND seat_id BETWEEN :startSeatId AND :endSeatId
         AND expire_time < :nowStr
     )`,
    { replacements: { movieShowtimeId, startSeatId, endSeatId, nowStr } }
  );

  // Xóa các bản ghi seat_hold hết hạn
  await sequelize.query(
    `DELETE FROM seat_hold
     WHERE movie_showtime_id = :movieShowtimeId
       AND seat_id BETWEEN :startSeatId AND :endSeatId
       AND expire_time < :nowStr`,
    { replacements: { movieShowtimeId, startSeatId, endSeatId, nowStr } }
  );

  // 4. Lấy thông tin ghế với status từ ShowtimeSeat (nếu có) hoặc từ Seat
  const seats = await sequelize.query(
    `
    SELECT
      s.SEAT_ID as seat_id, s.SEAT_CODE as seat_code, s.SEAT_TYPE_ID as seat_type_id,
      st.SEAT_TYPE_NAME as seat_type_name, st.PRICE as price,
      COALESCE(ss.STATUS, s.STATUS) AS status,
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

  // 5. Format datetime cho client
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

const holdSeats = async (movieShowtimeId, seatIds, accountId) => {
  const models = require("../models");
  const { Op } = require("sequelize");
  const moment = require("moment-timezone");
  const HOLD_MINUTES = 5;
  const now = moment().tz("Asia/Ho_Chi_Minh").format("YYYY-MM-DD HH:mm:ss");
  const expireTime = moment()
    .tz("Asia/Ho_Chi_Minh")
    .add(HOLD_MINUTES, "minutes")
    .format("YYYY-MM-DD HH:mm:ss");

  // 1. Check if all seats are available (kiểm tra cả trong ShowtimeSeat và Seat)
  const seats = await models.Seat.findAll({
    where: {
      seat_id: { [Op.in]: seatIds },
      status: "available",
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
    // Tìm ghế nào không available để trả về thông báo cụ thể
    const unavailableSeats = await models.Seat.findAll({
      where: {
        seat_id: { [Op.in]: seatIds },
        status: { [Op.ne]: "available" },
      },
      include: [
        {
          model: models.SeatType,
          as: "seatType",
          attributes: ["seat_type_name"],
        },
      ],
    });

    const unavailableSeatCodes = unavailableSeats
      .map((seat) => seat.seat_code)
      .join(", ");
    throw new Error(
      `Seats ${unavailableSeatCodes} have been booked before. Please select different seats.`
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
      .map((ss) => ss.seat.seat_code)
      .join(", ");
    throw new Error(
      `Seats ${bookedSeatCodes} have been booked before for this showtime. Please select different seats.`
    );
  }

  // 3. Hold seats using transaction
  await sequelize.transaction(async (transaction) => {
    // 3.1. Insert vào seat_hold (giữ nguyên logic cũ)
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

      // 3.2. Update status trong Seat
      await sequelize.query(
        `UPDATE seat SET status = 'hold' WHERE seat_id = :seatId`,
        {
          replacements: { seatId: seat.seat_id },
          transaction,
        }
      );

      // 3.3. Insert/Update vào ShowtimeSeat (sử dụng MERGE cho SQL Server)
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

const getSeatPrices = async (movieShowtimeId, seatIds) => {
  const models = require("../models");
  const { Op } = require("sequelize");

  // 1. Lấy version_id từ movie_showtime_id
  const showtime = await models.MovieShowtime.findByPk(movieShowtimeId);
  if (!showtime) throw new Error("Showtime not found");
  const movie = await models.Movie.findByPk(showtime.movie_id);
  if (!movie) throw new Error("Movie not found");
  const versionId = movie.version_id;

  // 2. Lấy giá version
  const version = await models.MovieVersion.findByPk(versionId);
  if (!version) throw new Error("Movie version not found");
  const versionPrice = Number(version.price);

  // 3. Lấy thông tin ghế và giá seat_type
  const seats = await models.Seat.findAll({
    where: { seat_id: { [Op.in]: seatIds } },
    include: [
      {
        model: models.SeatType,
        as: "seatType",
        attributes: ["seat_type_name", "price"],
      },
    ],
  });
  if (seats.length !== seatIds.length) {
    throw new Error("One or more seats not found");
  }

  // 4. Tính giá từng ghế
  return seats.map((seat) => ({
    seat_id: seat.seat_id,
    seat_code: seat.seat_code,
    price: Number(seat.seatType.price) + versionPrice,
  }));
};

const getAllFoodDrinks = async () => {
  try {
    const models = require("../models");
    const items = await models.FoodDrink.findAll({
      attributes: [
        "foodDrinkId",
        "foodDrinkName",
        "quantity",
        "price",
        "type",
        "status",
        "food_drink_url",
      ],
      where: {
        status: 1, // Chỉ lấy các item có status = 1 (active)
      },
      order: [["foodDrinkId", "ASC"]],
    });

    return items.map((item) => ({
      food_drink_id: item.foodDrinkId,
      food_drink_name: item.foodDrinkName,
      quantity: item.quantity,
      price: Number(item.price),
      type: item.type,
      status: item.status,
      food_drink_url: item.food_drink_url,
    }));
  } catch (error) {
    console.error("[BookingService][getAllFoodDrinks]", error);
    throw error;
  }
};

const getPromotionByCode = async (promotionCode) => {
  const { sequelize } = require("../config/database");
  const { QueryTypes } = require("sequelize");
  const moment = require("moment-timezone");
  const result = await sequelize.query(
    `SELECT PROMOTION_ID as promotion_id, PROMOTION_CODE as promotion_code, TITLE as title, DISCOUNT_LEVEL as discount_level, DETAIL as detail,
            CONVERT(varchar, START_TIME, 120) as start_time, CONVERT(varchar, END_TIME, 120) as end_time, IMAGE as image, QUANTITY as quantity
     FROM promotion
     WHERE PROMOTION_CODE = :promotionCode`,
    {
      replacements: { promotionCode },
      type: QueryTypes.SELECT,
    }
  );
  if (!result || result.length === 0) return null;
  const promo = result[0];
  // Kiểm tra end_time
  const now = moment().tz("Asia/Ho_Chi_Minh");
  const endTime = moment(promo.end_time, "YYYY-MM-DD HH:mm:ss");
  if (now.isAfter(endTime)) return { expired: true };
  return {
    promotion_id: promo.promotion_id,
    promotion_code: promo.promotion_code,
    title: promo.title,
    discount_level: promo.discount_level,
    detail: promo.detail,
    start_time: promo.start_time,
    end_time: promo.end_time,
    image: promo.image,
    quantity: promo.quantity,
  };
};

const getAccountByPhoneNumber = async (phoneNumber) => {
  const { sequelize } = require("../config/database");
  const { QueryTypes } = require("sequelize");

  const result = await sequelize.query(
    `SELECT ACCOUNT_ID as account_id, USERNAME as username, EMAIL as email, FULL_NAME as full_name, 
            PHONE_NUMBER as phone_number, ADDRESS_DETAIL as address_detail, ROLE_ID as role_id, 
            STATUS as status, CONVERT(varchar, CREATED_AT, 120) as created_at
     FROM account
     WHERE PHONE_NUMBER = :phoneNumber AND STATUS = 1`,
    {
      replacements: { phoneNumber },
      type: QueryTypes.SELECT,
    }
  );

  if (!result || result.length === 0) return null;

  const account = result[0];
  return {
    account_id: account.account_id,
    username: account.username,
    email: account.email,
    full_name: account.full_name,
    phone_number: account.phone_number,
    address_detail: account.address_detail,
    role_id: account.role_id,
    status: account.status,
    created_at: account.created_at,
  };
};

const getMoviesWithShowtimesToday = async () => {
  const moment = require("moment-timezone");
  const today = moment().tz(VIETNAM_TIMEZONE).format("YYYY-MM-DD");
  const { sequelize } = require("../config/database");
  const { QueryTypes } = require("sequelize");
  const models = require("../models");

  // Lấy movie_id có suất chiếu hôm nay
  const movieIds = await sequelize.query(
    `SELECT DISTINCT MOVIE_ID FROM movie_showtime WHERE CONVERT(date, START_TIME) = :today`,
    {
      replacements: { today },
      type: QueryTypes.SELECT,
    }
  );
  if (!movieIds || movieIds.length === 0) return [];
  const ids = movieIds.map((row) => row.MOVIE_ID);

  // Lấy thông tin phim
  const movies = await models.Movie.findAll({
    where: { movie_id: { [Op.in]: ids } },
    attributes: [
      "movie_id",
      "movie_name_english",
      "poster_url",
      "duration",
      "age_rating",
      "director",
      "actor",
      "content",
      "from_date",
      "to_date",
      "rating",
    ],
    order: [["movie_name_english", "ASC"]],
  });

  // Lấy genres cho tất cả phim
  const movieGenres = await models.MovieGenres.findAll({
    where: { movie_id: { [Op.in]: ids } },
    attributes: ["movie_id", "genres_id"],
  });
  const genresMap = {};
  movieGenres.forEach((mg) => {
    if (!genresMap[mg.movie_id]) genresMap[mg.movie_id] = [];
    genresMap[mg.movie_id].push(mg.genres_id);
  });
  // Lấy thông tin genres
  const allGenres = await models.Genres.findAll();
  const genresDict = {};
  allGenres.forEach((g) => {
    genresDict[g.genresId] = g.genresName;
  });

  // Lấy tất cả suất chiếu hôm nay cho các movie
  const showtimesRaw = await sequelize.query(
    `SELECT ms.MOVIE_ID, ms.CINEMA_ROOM_ID, ms.START_TIME, ms.END_TIME, cr.CINEMA_ROOM_NAME
     FROM movie_showtime ms
     LEFT JOIN cinema_room cr ON ms.CINEMA_ROOM_ID = cr.CINEMA_ROOM_ID
     WHERE CONVERT(date, ms.START_TIME) = :today
     ORDER BY ms.START_TIME ASC`,
    {
      replacements: { today },
      type: QueryTypes.SELECT,
    }
  );
  // Gom showtimes theo movie_id
  const showtimesMap = {};
  showtimesRaw.forEach((st) => {
    if (!showtimesMap[st.MOVIE_ID]) showtimesMap[st.MOVIE_ID] = [];
    showtimesMap[st.MOVIE_ID].push({
      cinemaRoom: {
        cinemaRoomId: st.CINEMA_ROOM_ID,
        cinemaRoomName: st.CINEMA_ROOM_NAME,
      },
      startTime: st.START_TIME,
      endTime: st.END_TIME,
    });
  });

  // Trả về đúng format
  return movies.map((m) => ({
    movie: {
      movieId: m.movie_id,
      movieNameEnglish: m.movie_name_english,
      poster_url: m.poster_url,
      duration: m.duration,
      age_rating: m.age_rating,
      rating: m.rating,
      director: m.director,
      actor: m.actor,
      content: m.content,
      from_date: m.from_date,
      to_date: m.to_date,
      genres: (genresMap[m.movie_id] || []).map((gid) => ({
        genresId: gid,
        genresName: genresDict[gid] || null,
      })),
    },
    showtimes: (showtimesMap[m.movie_id] || []).map((st) => ({
      cinemaRoom: st.cinemaRoom,
      startTime: formatVNDateTimeForClient(st.startTime),
      endTime: formatVNDateTimeForClient(st.endTime),
    })),
  }));
};

/**
 * Confirm booking and create invoice
 * @param {string} accountId
 * @param {object} bookingData
 * @returns {Promise<object>}
 */
const confirmBooking = async (accountId, bookingData) => {
  // TODO: Implement confirm booking logic
  // This should create invoice, update seat status, etc.
  // For now, return a placeholder response
  return {
    message: "Booking confirmed successfully",
    booking_id: "temp_" + Date.now(),
    account_id: accountId,
    booking_data: bookingData,
  };
};

/**
 * Get customer's booking history
 * @param {string} accountId
 * @returns {Promise<Array>}
 */
const getMyBookings = async (accountId) => {
  // TODO: Implement get my bookings logic
  // This should return customer's booking history
  return [];
};

/**
 * Manage bookings (for admin/employee)
 * @param {string} accountId
 * @returns {Promise<Array>}
 */
const manageBookings = async (accountId) => {
  // TODO: Implement manage bookings logic
  // This should return bookings for management
  return [];
};

/**
 * Get booking details by ID
 * @param {string} id
 * @returns {Promise<object>}
 */
const getBookingDetails = async (id) => {
  // TODO: Implement get booking details logic
  // This should return detailed booking information
  return {
    booking_id: id,
    message: "Booking details placeholder",
  };
};

/**
 * Release seat back to available status
 * @param {number} seatId
 * @returns {Promise<object>}
 */
const releaseSeat = async (seatId) => {
  const models = require("../models");

  try {
    // Kiểm tra xem ghế có tồn tại không
    const seat = await models.Seat.findByPk(seatId);
    if (!seat) {
      throw new Error(`Seat with ID ${seatId} not found`);
    }

    await sequelize.transaction(async (transaction) => {
      // Update seat status to available
      await models.Seat.update(
        { status: "available" },
        {
          where: { seat_id: seatId },
          transaction,
        }
      );

      // Remove from seat_hold table if exists
      await sequelize.query(`DELETE FROM seat_hold WHERE seat_id = :seatId`, {
        replacements: { seatId },
        transaction,
      });

      // Update ShowtimeSeat status to available (nếu có)
      await sequelize.query(
        `
        UPDATE SHOWTIMESEAT 
        SET STATUS = 'available', BOOKED_BY = NULL, BOOKED_AT = NULL 
        WHERE SEAT_ID = :seatId AND STATUS = 'holded'
      `,
        {
          replacements: { seatId },
          transaction,
        }
      );
    });

    return { seat_id: seatId, status: "available" };
  } catch (error) {
    console.error("[BookingService][releaseSeat]", error);
    throw error;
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
  confirmBooking,
  getMyBookings,
  manageBookings,
  getBookingDetails,
  releaseSeat,
};
