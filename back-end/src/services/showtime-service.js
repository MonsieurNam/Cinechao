// src/services/showtime-service.js

const { MovieShowtime, Movie, CinemaRoom } = require("../models");
const { sequelize } = require("../config/database");
const { Op } = require("sequelize");

// [BƯỚC 1]: Import đúng các hàm từ các file utility tương ứng
const {
  toVNDateTimeString,
  formatVNDateTimeForClient,
} = require("../utils/vnDateTime-v02");
const { createDateRange, isValidDate } = require("../utils/dateTimeUtils"); // Giữ lại các hàm cần thiết từ file cũ
const { ApiError } = require("../utils/ApiError");

const getPaginatedShowtimes = async (page = 1, limit = 10) => {
  const offset = (page - 1) * limit;

  const countQuery = `SELECT COUNT(*) as total FROM movie_showtime`;
  const dataQuery = `
    SELECT
      ms.MOVIE_SHOWTIME_ID as movieShowtimeId,
      ms.MOVIE_ID as movieId,
      ms.CINEMA_ROOM_ID as cinemaRoomId,
      ms.START_TIME as startTime,
      ms.END_TIME as endTime,
      m.MOVIE_NAME_ENGLISH as 'movie.movieNameEnglish',
      m.POSTER_URL as 'movie.posterUrl',
      cr.CINEMA_ROOM_NAME as 'cinemaRoom.cinemaRoomName'
    FROM movie_showtime ms
    LEFT JOIN movie m ON ms.MOVIE_ID = m.MOVIE_ID
    LEFT JOIN cinema_room cr ON ms.CINEMA_ROOM_ID = cr.CINEMA_ROOM_ID
    ORDER BY ms.START_TIME ASC
    OFFSET ? ROWS FETCH NEXT ? ROWS ONLY
  `;

  const [countResult] = await sequelize.query(countQuery, {
    type: sequelize.QueryTypes.SELECT,
  });
  const rows = await sequelize.query(dataQuery, {
    replacements: [offset, parseInt(limit)],
    type: sequelize.QueryTypes.SELECT,
  });

  // [BƯỚC 2]: SỬ DỤNG HÀM CHUẨN từ vnDateTime.js
  const formattedShowtimes = rows.map((row) => ({
    ...row,
    startTime: formatVNDateTimeForClient(row.startTime),
    endTime: formatVNDateTimeForClient(row.endTime),
  }));

  return {
    totalItems: countResult.total,
    totalPages: Math.ceil(countResult.total / limit),
    currentPage: parseInt(page),
    showtimes: formattedShowtimes,
  };
};

const getShowtimesByMovieId = async (movieId) => {
  const uuidRegex =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
  if (!uuidRegex.test(movieId)) {
    throw new ApiError(400, "Invalid movieId format. Please use a valid UUID.");
  }

  const query = `
    SELECT
      ms.MOVIE_SHOWTIME_ID as movieShowtimeId,
      ms.START_TIME as startTime,
      ms.END_TIME as endTime,
      cr.CINEMA_ROOM_NAME as 'cinemaRoom.cinemaRoomName',
      m.MOVIE_NAME_ENGLISH as movieNameEnglish
    FROM movie_showtime ms
    LEFT JOIN cinema_room cr ON ms.CINEMA_ROOM_ID = cr.CINEMA_ROOM_ID
    LEFT JOIN movie m ON ms.MOVIE_ID = m.MOVIE_ID
    WHERE ms.MOVIE_ID = ?
    ORDER BY ms.START_TIME ASC
  `;

  const rows = await sequelize.query(query, {
    replacements: [movieId],
    type: sequelize.QueryTypes.SELECT,
  });

  // [BƯỚC 2]: SỬ DỤNG HÀM CHUẨN từ vnDateTime.js
  return rows.map((row) => ({
    movieShowtimeId: row.movieShowtimeId,
    startTime: formatVNDateTimeForClient(row.startTime),
    endTime: formatVNDateTimeForClient(row.endTime),
    movieNameEnglish: row.movieNameEnglish,
    cinemaRoom: {
      cinemaRoomName: row["cinemaRoom.cinemaRoomName"],
    },
  }));
};

const getShowtimesByDate = async (date) => {
  if (!isValidDate(date)) {
    throw new ApiError(400, "Invalid date format. Please use YYYY-MM-DD.");
  }
  const { startDate, endDate } = createDateRange(date);

  const query = `
    SELECT
      ms.MOVIE_SHOWTIME_ID as movieShowtimeId,
      ms.MOVIE_ID as movieId,
      ms.START_TIME as startTime,
      ms.END_TIME as endTime,
      m.MOVIE_NAME_ENGLISH as 'movie.movieNameEnglish',
      cr.CINEMA_ROOM_NAME as 'cinemaRoom.cinemaRoomName'
    FROM movie_showtime ms
    LEFT JOIN movie m ON ms.MOVIE_ID = m.MOVIE_ID
    LEFT JOIN cinema_room cr ON ms.CINEMA_ROOM_ID = cr.CINEMA_ROOM_ID
    WHERE ms.START_TIME BETWEEN ? AND ?
    ORDER BY ms.START_TIME ASC
  `;

  const rows = await sequelize.query(query, {
    replacements: [startDate, endDate],
    type: sequelize.QueryTypes.SELECT,
  });

  // Lấy genres cho từng movie
  const showtimesWithGenres = await Promise.all(
    rows.map(async (row) => {
      const genresQuery = `
        SELECT 
          g.GENRES_ID as genresId,
          g.GENRES_NAME as genresName
        FROM movie_genres mg
        LEFT JOIN genres g ON mg.GENRES_ID = g.GENRES_ID
        WHERE mg.MOVIE_ID = ?
        ORDER BY g.GENRES_NAME ASC
      `;

      const genres = await sequelize.query(genresQuery, {
        replacements: [row.movieId],
        type: sequelize.QueryTypes.SELECT,
      });

      return {
        movieShowtimeId: row.movieShowtimeId,
        movieId: row.movieId,
        startTime: formatVNDateTimeForClient(row.startTime),
        endTime: formatVNDateTimeForClient(row.endTime),
        movie: {
          movieNameEnglish: row["movie.movieNameEnglish"],
        },
        cinemaRoom: {
          cinemaRoomName: row["cinemaRoom.cinemaRoomName"],
        },
        genres: genres.map((genre) => ({
          genresId: genre.genresId,
          genresName: genre.genresName,
        })),
      };
    })
  );

  return showtimesWithGenres;
};

const createShowtime = async (showtimeData) => {
  const { movie_id, cinema_room_id, date, start_time, end_time } = showtimeData;

  const startTimeVN = toVNDateTimeString(date, start_time);
  const endTimeVN = toVNDateTimeString(date, end_time);

  if (!startTimeVN || !endTimeVN)
    throw new ApiError(400, "Ngày hoặc giờ không hợp lệ.");
  if (new Date(startTimeVN) >= new Date(endTimeVN))
    throw new ApiError(400, "Giờ bắt đầu phải trước giờ kết thúc.");

  const t = await sequelize.transaction();
  try {
    const movie = await Movie.findByPk(movie_id, { transaction: t });
    if (!movie) throw new ApiError(404, "Phim không tồn tại");

    const cinemaRoom = await CinemaRoom.findByPk(cinema_room_id, {
      transaction: t,
    });
    if (!cinemaRoom) throw new ApiError(404, "Phòng chiếu không tồn tại");

    const checkOverlapQuery = `
      SELECT TOP 1 1 FROM movie_showtime
      WHERE CINEMA_ROOM_ID = ? AND START_TIME < ? AND END_TIME > ?`;
    const [existing] = await sequelize.query(checkOverlapQuery, {
      replacements: [cinema_room_id, endTimeVN, startTimeVN],
      type: sequelize.QueryTypes.SELECT,
      transaction: t,
    });

    if (existing)
      throw new ApiError(
        409,
        "Suất chiếu bị trùng lặp thời gian trong phòng này"
      );

    const insertQuery = `
      INSERT INTO movie_showtime (MOVIE_ID, CINEMA_ROOM_ID, START_TIME, END_TIME)
      VALUES (?, ?, ?, ?);
      SELECT SCOPE_IDENTITY() as id;
    `;
    const [[{ id: newShowtimeId }]] = await sequelize.query(insertQuery, {
      replacements: [movie_id, cinema_room_id, startTimeVN, endTimeVN],
      transaction: t,
    });

    if (!newShowtimeId)
      throw new ApiError(500, "Không thể tạo ID của suất chiếu vừa tạo.");

    const newShowtime = await MovieShowtime.findByPk(newShowtimeId, {
      transaction: t,
    });
    await t.commit();
    return newShowtime;
  } catch (error) {
    await t.rollback();
    throw error;
  }
};

const updateShowtime = async (showtime_id, updateData) => {
  const t = await sequelize.transaction();
  try {
    const [existingShowtime] = await sequelize.query(
      "SELECT * FROM movie_showtime WHERE MOVIE_SHOWTIME_ID = ?",
      {
        replacements: [showtime_id],
        type: sequelize.QueryTypes.SELECT,
        transaction: t,
      }
    );
    if (!existingShowtime) throw new ApiError(404, "Suất chiếu không tồn tại");

    let setClauses = [];
    let replacements = [];

    if (updateData.movie_id) {
      setClauses.push("MOVIE_ID = ?");
      replacements.push(updateData.movie_id);
    }
    if (updateData.cinema_room_id) {
      setClauses.push("CINEMA_ROOM_ID = ?");
      replacements.push(updateData.cinema_room_id);
    }

    if (updateData.date && updateData.start_time && updateData.end_time) {
      const startTimeVN = toVNDateTimeString(
        updateData.date,
        updateData.start_time
      );
      const endTimeVN = toVNDateTimeString(
        updateData.date,
        updateData.end_time
      );

      if (!startTimeVN || !endTimeVN)
        throw new ApiError(400, "Ngày hoặc giờ không hợp lệ.");
      if (new Date(startTimeVN) >= new Date(endTimeVN))
        throw new ApiError(400, "Giờ bắt đầu phải trước giờ kết thúc.");

      setClauses.push("START_TIME = ?");
      replacements.push(startTimeVN);
      setClauses.push("END_TIME = ?");
      replacements.push(endTimeVN);
    }
    if (setClauses.length === 0) {
      await t.commit();
      return existingShowtime;
    }

    replacements.push(showtime_id);
    const updateQuery = `UPDATE movie_showtime SET ${setClauses.join(
      ", "
    )} OUTPUT INSERTED.* WHERE MOVIE_SHOWTIME_ID = ?`;
    const [updatedResult] = await sequelize.query(updateQuery, {
      replacements: replacements,
      type: sequelize.QueryTypes.UPDATE,
      transaction: t,
    });
    await t.commit();
    return updatedResult[0];
  } catch (error) {
    await t.rollback();
    throw error;
  }
};

const deleteShowtime = async (showtimeId) => {
  const showtime = await MovieShowtime.findByPk(showtimeId);
  if (!showtime) throw new ApiError(404, "Showtime not found.");
  await showtime.destroy();
  return true;
};

module.exports = {
  getPaginatedShowtimes,
  getShowtimesByMovieId,
  getShowtimesByDate,
  createShowtime,
  updateShowtime,
  deleteShowtime,
};
