const {
  Movie,
  MovieGenres,
  sequelize,
  MovieShowtime,
  CinemaRoom,
  Genres,
} = require("../models");
const { Op } = require("sequelize");
const moment = require("moment-timezone");
const { formatDateTimeForClient } = require("../utils/dateTimeUtils");
const {
  toVNDateTimeString,
  formatVNDateTimeForClient,
  calculateEndTime,
} = require("../utils/vnDateTime-v02");

const getAllMovies = async () => {
  try {
    // Lấy tất cả phim active (status = 1) kèm from_date, to_date, rating
    const movies = await Movie.findAll({
      where: { status: 1 }, // Chỉ lấy movie có status = 1 (active)
      attributes: [
        "movie_id",
        "movie_name_english",
        "poster_url",
        "duration",
        "age_rating",
        "from_date",
        "to_date",
        "rating",
      ],
      order: [["movie_name_english", "ASC"]],
    });
    // Lấy danh sách movie_id
    const movieIds = movies.map((m) => m.movie_id);
    // Lấy showtime cho tất cả phim
    const showtimes = await MovieShowtime.findAll({
      where: { movie_id: { [Op.in]: movieIds } },
      attributes: ["movie_id"],
    });
    const movieHasShowtime = new Set(showtimes.map((s) => s.movie_id));
    // Lấy genres cho tất cả phim
    const movieGenres = await MovieGenres.findAll({
      where: { movie_id: { [Op.in]: movieIds } },
      attributes: ["movie_id", "genres_id"],
    });
    // Group genres theo movie_id
    const genresMap = {};
    movieGenres.forEach((mg) => {
      if (!genresMap[mg.movie_id]) genresMap[mg.movie_id] = [];
      genresMap[mg.movie_id].push(mg.genres_id);
    });
    // Lấy thời gian hiện tại tại Việt Nam
    const now = moment().tz("Asia/Ho_Chi_Minh").format("YYYY-MM-DD HH:mm:ss");
    return movies.map((m) => {
      let status = "draft";
      let from = m.from_date
        ? moment(m.from_date)
            .tz("Asia/Ho_Chi_Minh")
            .format("YYYY-MM-DD HH:mm:ss")
        : null;
      let to = m.to_date
        ? moment(m.to_date).tz("Asia/Ho_Chi_Minh").format("YYYY-MM-DD HH:mm:ss")
        : null;
      if (movieHasShowtime.has(m.movie_id)) {
        if (from && to) {
          if (now < from) status = "coming soon";
          else if (now > to) status = "ended";
          else status = "scheduled";
        }
      }
      return {
        movie_id: m.movie_id,
        movie_name_english: m.movie_name_english,
        poster_url: m.poster_url,
        duration: m.duration,
        age_rating: m.age_rating,
        rating: m.rating,
        from_date: from,
        to_date: to,
        status,
        hasShowtime: movieHasShowtime.has(m.movie_id),
        genres: genresMap[m.movie_id] || [],
        now, // trả về luôn thời gian hiện tại để debug nếu cần
      };
    });
  } catch (error) {
    console.error("[AdminMovieService][getAllMovies]", error);
    throw error;
  }
};

const getMovieDetails = async (movieId) => {
  const movie = await Movie.findOne({
    where: { movie_id: movieId, status: 1 }, // Chỉ lấy movie active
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

  const models = require("../models");
  const movieGenres = await models.MovieGenres.findAll({
    where: { movie_id: movieId },
    attributes: ["genres_id"],
  });
  const genresIds = movieGenres.map((g) => g.genres_id);
  let genres = [];
  if (genresIds.length > 0) {
    genres = await models.Genres.findAll({ where: { genresId: genresIds } });
    genres = genres.map((g) => ({
      genresId: g.genresId,
      genresName: g.genresName,
    }));
  }
  let product_company_name = null;
  if (movie.company_id) {
    const company = await models.ProductionCompany.findByPk(movie.company_id);
    if (company) product_company_name = company.company_name;
  }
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
    genres, // Trả về mảng object {genresId, genresName}
    product_company_name,
    version_name,
  };
};

const createMovie = async (movieData) => {
  const t = await sequelize.transaction();
  try {
    // Tạo movie
    const movie = await Movie.create(
      {
        movie_name_english: movieData.movie_name_english,
        director: movieData.director,
        actor: movieData.actor,
        content: movieData.content,
        from_date: movieData.from_date,
        to_date: movieData.to_date,
        trailer_url: movieData.trailer_url || null,
        poster_url: movieData.poster_url || null,
        banner_url: movieData.banner_url || null,
        duration: movieData.duration,
        age_rating: movieData.age_rating,
        version_id: movieData.version_id,
        company_id: movieData.company_id,
      },
      { transaction: t }
    );

    // Lưu genres (nhiều genres)
    if (Array.isArray(movieData.genres) && movieData.genres.length > 0) {
      const movieGenres = movieData.genres.map((genres_id) => ({
        movie_id: movie.movie_id,
        genres_id,
      }));
      await MovieGenres.bulkCreate(movieGenres, { transaction: t });
    }

    await t.commit();
    return movie;
  } catch (error) {
    await t.rollback();
    throw error;
  }
};

const addMovieShowtimes = async (movieId, showtimes) => {
  // Lấy movie và duration
  const movie = await Movie.findByPk(movieId);
  if (!movie) {
    return showtimes.map((st) => ({
      success: false,
      error: "Movie not found",
      input: st,
    }));
  }
  const fromDate = moment(movie.from_date).tz("Asia/Ho_Chi_Minh");
  const toDate = moment(movie.to_date).tz("Asia/Ho_Chi_Minh");
  const duration = movie.duration;

  const results = [];
  for (const st of showtimes) {
    try {
      // Validate cinema room
      const room = await CinemaRoom.findByPk(st.cinema_room_id);
      if (!room) throw new Error("Cinema room not found");
      // Bắt đầu transaction
      const t = await sequelize.transaction();
      try {
        const startDateTimeVN = toVNDateTimeString(st.date, st.time);
        const endDateTimeVN = calculateEndTime(startDateTimeVN, duration);
        console.log("DEBUG SHOWTIME VN:", { startDateTimeVN, endDateTimeVN });
        if (
          moment
            .tz(startDateTimeVN, "YYYY-MM-DD HH:mm:ss", "Asia/Ho_Chi_Minh")
            .isBefore(fromDate) ||
          moment
            .tz(endDateTimeVN, "YYYY-MM-DD HH:mm:ss", "Asia/Ho_Chi_Minh")
            .isAfter(toDate.clone().endOf("day"))
        )
          throw new Error(
            "Showtime must be within movie's from_date and to_date"
          );
        // Kiểm tra overlap bằng raw query với local time
        const checkOverlapQuery = `
          SELECT TOP 1 1 FROM movie_showtime
          WHERE CINEMA_ROOM_ID = ? AND START_TIME < ? AND END_TIME > ?`;
        const [existing] = await sequelize.query(checkOverlapQuery, {
          replacements: [st.cinema_room_id, endDateTimeVN, startDateTimeVN],
          type: sequelize.QueryTypes.SELECT,
          transaction: t,
        });
        if (existing)
          throw new Error(
            "Showtime overlaps with another showtime in this room"
          );
        // Insert showtime bằng local time
        const insertQuery = `
          INSERT INTO movie_showtime (MOVIE_ID, CINEMA_ROOM_ID, START_TIME, END_TIME)
          VALUES (?, ?, ?, ?);
          SELECT SCOPE_IDENTITY() as id;
        `;
        const result = await sequelize.query(insertQuery, {
          replacements: [
            movieId,
            st.cinema_room_id,
            startDateTimeVN,
            endDateTimeVN,
          ],
          transaction: t,
        });
        // Lấy ID mới tạo
        let newShowtimeId;
        if (Array.isArray(result) && result.length > 0) {
          const idRow = result[0].find((row) => row && row.id !== undefined);
          if (idRow) {
            newShowtimeId = idRow.id;
          }
        }
        if (!newShowtimeId) {
          console.error(
            "DEBUG: sequelize.query result for SCOPE_IDENTITY:",
            JSON.stringify(result, null, 2)
          );
          throw new Error(
            "Không thể lấy ID của suất chiếu vừa tạo từ SCOPE_IDENTITY."
          );
        }
        const newShowtime = await MovieShowtime.findByPk(newShowtimeId, {
          transaction: t,
        });
        await t.commit();
        results.push({
          success: true,
          data: {
            movie_showtime_id: newShowtime.movie_showtime_id,
            cinema_room_id: st.cinema_room_id,
            start_time: startDateTimeVN,
            end_time: endDateTimeVN,
          },
        });
      } catch (error) {
        await t.rollback();
        results.push({ success: false, error: error.message, input: st });
      }
    } catch (error) {
      results.push({ success: false, error: error.message, input: st });
    }
  }
  return results;
};

const getShowtimesByMovie = async (movieId) => {
  const showtimes = await MovieShowtime.findAll({
    where: { movie_id: movieId },
    include: [
      {
        model: CinemaRoom,
        as: "cinema_room",
        attributes: ["cinema_room_id", "cinema_room_name"],
      },
    ],
    order: [["start_time", "ASC"]],
  });
  return showtimes.map((st) => {
    // Luôn ép lại format bằng hàm util mới, không dùng giá trị gốc
    const startTime = formatVNDateTimeForClient(st.start_time);
    const endTime = formatVNDateTimeForClient(st.end_time);
    return {
      movie_showtime_id: st.movie_showtime_id,
      cinema_room_id: st.cinema_room_id,
      cinema_room_name: st.cinema_room?.cinema_room_name,
      start_time: startTime,
      end_time: endTime,
    };
  });
};

const updateShowtime = async (showtimeId, data) => {
  const showtime = await MovieShowtime.findByPk(showtimeId);
  if (!showtime) throw new Error("Showtime not found");

  // Nếu có thay đổi thời gian thì cần check overlap và tính lại end_time
  if (data.date && data.time) {
    const movie = await Movie.findByPk(showtime.movie_id);
    if (!movie) throw new Error("Movie not found");
    const duration = movie.duration;

    // Sử dụng hàm toVNDateTimeString để tạo start time string
    const startDateTimeVN = toVNDateTimeString(data.date, data.time);
    if (!startDateTimeVN) throw new Error("Invalid date/time format");

    // Sử dụng hàm calculateEndTime để tính end time
    const endDateTimeVN = calculateEndTime(startDateTimeVN, duration);

    // Check overlap bằng raw query để tránh vấn đề format
    const checkOverlapQuery = `
      SELECT TOP 1 1 FROM movie_showtime
      WHERE CINEMA_ROOM_ID = ? AND MOVIE_SHOWTIME_ID != ? 
      AND START_TIME < ? AND END_TIME > ?`;
    const [existing] = await sequelize.query(checkOverlapQuery, {
      replacements: [
        data.cinema_room_id || showtime.cinema_room_id,
        showtimeId,
        endDateTimeVN,
        startDateTimeVN,
      ],
      type: sequelize.QueryTypes.SELECT,
    });
    if (existing)
      return { error: "Showtime overlaps with another showtime in this room" };

    // Sử dụng raw query để update thay vì Sequelize model
    const updateQuery = `
      UPDATE movie_showtime 
      SET START_TIME = ?, END_TIME = ?
      WHERE MOVIE_SHOWTIME_ID = ?`;
    await sequelize.query(updateQuery, {
      replacements: [startDateTimeVN, endDateTimeVN, showtimeId],
      type: sequelize.QueryTypes.UPDATE,
    });
  }

  // Update cinema_room_id nếu có
  if (data.cinema_room_id) {
    const updateRoomQuery = `
      UPDATE movie_showtime 
      SET CINEMA_ROOM_ID = ?
      WHERE MOVIE_SHOWTIME_ID = ?`;
    await sequelize.query(updateRoomQuery, {
      replacements: [data.cinema_room_id, showtimeId],
      type: sequelize.QueryTypes.UPDATE,
    });
  }

  // Lấy dữ liệu đã update từ database
  const updatedShowtime = await MovieShowtime.findByPk(showtimeId);

  // Sử dụng formatVNDateTimeForClient để format date từ database về giờ Việt Nam để hiển thị cho client
  return {
    movie_showtime_id: updatedShowtime.movie_showtime_id,
    cinema_room_id: updatedShowtime.cinema_room_id,
    start_time: formatVNDateTimeForClient(updatedShowtime.start_time),
    end_time: formatVNDateTimeForClient(updatedShowtime.end_time),
  };
};

const deleteShowtime = async (showtimeId) => {
  const showtime = await MovieShowtime.findByPk(showtimeId);
  if (!showtime) throw new Error("Showtime not found");
  await showtime.destroy();
  return true;
};

const updateMovie = async (movieId, data) => {
  const t = await sequelize.transaction();
  try {
    const movie = await Movie.findByPk(movieId);
    if (!movie) throw new Error("Movie not found");

    // Chuẩn bị dữ liệu để update movie
    const movieUpdateData = {
      movie_name_english: data.movie_name_english,
      director: data.director,
      actor: data.actor,
      content: data.content,
      from_date: data.from_date,
      to_date: data.to_date,
      trailer_url: data.trailer_url,
      poster_url: data.poster_url,
      banner_url: data.banner_url,
      duration: data.duration,
      age_rating: data.age_rating,
      version_id: data.version_id,
      company_id: data.company_id,
    };

    // Loại bỏ các trường undefined để không overwrite giá trị hiện tại
    Object.keys(movieUpdateData).forEach((key) => {
      if (movieUpdateData[key] === undefined) {
        delete movieUpdateData[key];
      }
    });

    // Update movie
    await movie.update(movieUpdateData, { transaction: t });

    // Xử lý genres nếu có
    if (data.genres !== undefined) {
      // Xóa tất cả genres hiện tại
      await MovieGenres.destroy({
        where: { movie_id: movieId },
        transaction: t,
      });

      // Thêm genres mới nếu có
      if (Array.isArray(data.genres) && data.genres.length > 0) {
        const movieGenres = data.genres.map((genres_id) => ({
          movie_id: movieId,
          genres_id,
        }));
        await MovieGenres.bulkCreate(movieGenres, { transaction: t });
      }
    }

    await t.commit();
    return movie;
  } catch (error) {
    await t.rollback();
    throw error;
  }
};

const deleteMovie = async (movieId) => {
  try {
    const movie = await Movie.findByPk(movieId);
    if (!movie) throw new Error("Movie not found");

    // Soft delete: Chỉ cập nhật status thành 0 (inactive)
    await movie.update({ status: 0 });

    return true;
  } catch (error) {
    console.error("Delete movie error:", error);
    throw error;
  }
};

const restoreMovie = async (movieId) => {
  try {
    const movie = await Movie.findByPk(movieId);
    if (!movie) throw new Error("Movie not found");

    // Restore: Chuyển status từ 0 về 1 (active)
    await movie.update({ status: 1 });

    return true;
  } catch (error) {
    console.error("Restore movie error:", error);
    throw error;
  }
};

const getAllMoviesWithStatus = async () => {
  try {
    // Lấy tất cả phim (cả active và inactive) cho admin
    const movies = await Movie.findAll({
      attributes: [
        "movie_id",
        "movie_name_english",
        "poster_url",
        "duration",
        "age_rating",
        "from_date",
        "to_date",
        "rating",
        "status",
      ],
      order: [["movie_name_english", "ASC"]],
    });

    // Lấy danh sách movie_id
    const movieIds = movies.map((m) => m.movie_id);

    // Lấy showtime cho tất cả phim
    const showtimes = await MovieShowtime.findAll({
      where: { movie_id: { [Op.in]: movieIds } },
      attributes: ["movie_id"],
    });
    const movieHasShowtime = new Set(showtimes.map((s) => s.movie_id));

    // Lấy genres cho tất cả phim
    const movieGenres = await MovieGenres.findAll({
      where: { movie_id: { [Op.in]: movieIds } },
      attributes: ["movie_id", "genres_id"],
    });

    // Group genres theo movie_id
    const genresMap = {};
    movieGenres.forEach((mg) => {
      if (!genresMap[mg.movie_id]) genresMap[mg.movie_id] = [];
      genresMap[mg.movie_id].push(mg.genres_id);
    });

    // Lấy thời gian hiện tại tại Việt Nam
    const now = moment().tz("Asia/Ho_Chi_Minh").format("YYYY-MM-DD HH:mm:ss");

    return movies.map((m) => {
      let status = "draft";
      let from = m.from_date
        ? moment(m.from_date)
            .tz("Asia/Ho_Chi_Minh")
            .format("YYYY-MM-DD HH:mm:ss")
        : null;
      let to = m.to_date
        ? moment(m.to_date).tz("Asia/Ho_Chi_Minh").format("YYYY-MM-DD HH:mm:ss")
        : null;
      if (movieHasShowtime.has(m.movie_id)) {
        if (from && to) {
          if (now < from) status = "coming soon";
          else if (now > to) status = "ended";
          else status = "scheduled";
        }
      }

      return {
        movie_id: m.movie_id,
        movie_name_english: m.movie_name_english,
        poster_url: m.poster_url,
        duration: m.duration,
        age_rating: m.age_rating,
        rating: m.rating,
        from_date: from,
        to_date: to,
        status,
        isActive: m.status === 1, // Thêm trường để biết movie có active hay không
        hasShowtime: movieHasShowtime.has(m.movie_id),
        genres: genresMap[m.movie_id] || [],
        now,
      };
    });
  } catch (error) {
    console.error("[AdminMovieService][getAllMoviesWithStatus]", error);
    throw error;
  }
};

// Lấy tất cả suất chiếu cho giao diện calendar admin
const getAllShowtimesForCalendar = async () => {
  // Join MovieShowtime với Movie để lấy tên phim
  const showtimes = await MovieShowtime.findAll({
    include: [
      {
        model: Movie,
        as: "movie",
        attributes: ["movie_id", "movie_name_english"],
      },
    ],
    order: [["start_time", "ASC"]],
  });
  return showtimes.map((st) => {
    // Format startTime, endTime về giờ Việt Nam
    const startTimeVN = formatVNDateTimeForClient(st.start_time);
    const endTimeVN = formatVNDateTimeForClient(st.end_time);
    // Tính duration (phút)
    const duration = Math.round(
      (new Date(endTimeVN) - new Date(startTimeVN)) / 60000
    );
    return {
      movie_id: st.movie_id,
      movie_name_english: st.movie?.movie_name_english || null,
      cinema_room_id: st.cinema_room_id,
      startTime: startTimeVN,
      endTime: endTimeVN,
      duration,
    };
  });
};

module.exports = {
  getAllMovies,
  getAllMoviesWithStatus,
  getMovieDetails,
  createMovie,
  addMovieShowtimes,
  getShowtimesByMovie,
  updateShowtime,
  deleteShowtime,
  updateMovie,
  deleteMovie,
  restoreMovie,
  getAllShowtimesForCalendar,
};
