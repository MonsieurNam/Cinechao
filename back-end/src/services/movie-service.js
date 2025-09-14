// src/services/movie-service.js

const {
  Movie,
  MovieVersion,
  ProductionCompany,
  MovieGenres,
  Genres,
} = require("../models");
const { sequelize } = require("../config/database");
const { Op } = require("sequelize");

const getAllMovies = async (queryOptions) => {
  const page = parseInt(queryOptions.page, 10) || 1;
  const limit = parseInt(queryOptions.limit, 10) || 10;
  const offset = (page - 1) * limit;

  const { count, rows } = await Movie.findAndCountAll({
    where: {
      status: 1, // Chỉ lấy các movie có status = 1 (active)
    },
    limit,
    offset,
    include: [
      //   { model: Genres, as: "genre" },
      { model: MovieVersion, as: "version" },
      //   { model: ProductionCompany, as: "company" },
    ],
    order: [["from_date", "DESC"]],
  });

  return {
    totalItems: count,
    totalPages: Math.ceil(count / limit),
    currentPage: page,
    movies: rows,
  };
};

const getMovieById = async (movieId) => {
  const movie = await Movie.findOne({
    where: {
      movie_id: movieId,
      status: 1, // Chỉ lấy movie có status = 1 (active)
    },
    include: [{ model: MovieVersion, as: "version" }],
  });
  if (!movie) return null;

  // Lấy genres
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

  return {
    ...movie.toJSON(),
    genres, // Trả về mảng object {genresId, genresName}
  };
};

/**
 * Lấy tất cả phim (không phân trang)
 */
const getAllMoviesWithoutPagination = async () => {
  const movies = await Movie.findAll({
    where: {
      status: 1, // Chỉ lấy các movie có status = 1 (active)
    },
    include: [
      // { model: Genres, as: "genre" },
      { model: MovieVersion, as: "version" },
      // { model: ProductionCompany, as: "company" },
    ],
    order: [["from_date", "DESC"]],
  });

  return movies;
};

const createMovie = async (movieData) => {
  return await Movie.create(movieData);
};

const updateMovie = async (movieId, updateData) => {
  const movie = await Movie.findByPk(movieId);
  if (!movie) return null;
  await movie.update(updateData);
  return movie;
};

const deleteMovie = async (movieId) => {
  const movie = await Movie.findByPk(movieId);
  if (!movie) return false;
  await movie.destroy();
  return true;
};

/**
 * [MỚI] Tìm kiếm phim nâng cao theo tên và thể loại
 * @param {string} searchTerm - Chuỗi ký tự cần tìm
 * @returns {Promise<Movie[]>}
 */
const searchMovies = async (searchTerm) => {
  const models = require("../models"); // Import tất cả models để sử dụng
  const searchLimit = 5;

  // 1. Tìm phim theo tên (ưu tiên)
  const moviesByName = await Movie.findAll({
    where: {
      movie_name_english: {
        [Op.like]: `%${searchTerm}%`,
      },
      status: 1, // Chỉ tìm các phim đang active
    },
    limit: searchLimit,
    include: [{ model: MovieVersion, as: "version" }],
    order: [["from_date", "DESC"]],
  });

  // Nếu đã đủ 5 phim hoặc không tìm thấy phim nào theo tên, trả về kết quả ngay
  if (moviesByName.length >= searchLimit || moviesByName.length === 0) {
    return moviesByName;
  }

  // 2. Nếu chưa đủ 5 phim, tìm thêm theo thể loại
  const firstMovie = moviesByName[0];

  // Lấy thể loại đầu tiên của phim tìm được
  const firstMovieGenre = await models.MovieGenres.findOne({
    where: { movie_id: firstMovie.movie_id },
  });

  // Nếu phim đầu tiên không có thể loại, trả về kết quả hiện tại
  if (!firstMovieGenre) {
    return moviesByName;
  }
  const firstGenreId = firstMovieGenre.genres_id;

  // Số lượng phim cần tìm thêm
  const limitForGenre = searchLimit - moviesByName.length;
  // Lấy danh sách ID của các phim đã tìm được để loại trừ
  const existingMovieIds = moviesByName.map((movie) => movie.movie_id);

  // Dùng Raw SQL để tìm các phim khác có cùng thể loại
  const query = `
    SELECT TOP (:limitForGenre)
      m.*,
      mv.VERSION_NAME as [version.versionName],
      mv.PRICE as [version.price]
    FROM MOVIE m
    INNER JOIN MOVIE_GENRES mg ON m.MOVIE_ID = mg.MOVIE_ID
    LEFT JOIN movie_version mv ON m.VERSION_ID = mv.VERSION_ID
    WHERE mg.GENRES_ID = :firstGenreId
      AND m.STATUS = 1
      AND m.MOVIE_ID NOT IN (:existingMovieIds)
    ORDER BY m.FROM_DATE DESC
  `;

  const moviesByGenre = await sequelize.query(query, {
    replacements: {
      limitForGenre: limitForGenre,
      firstGenreId: firstGenreId,
      existingMovieIds: existingMovieIds,
    },
    model: Movie, // Map kết quả trả về thành các instance của model Movie
    mapToModel: true,
    nest: true, // Giúp tạo object lồng nhau như 'version.versionName'
  });

  // 3. Kết hợp hai kết quả lại
  const finalResults = [...moviesByName, ...moviesByGenre];

  return finalResults;
};

module.exports = {
  getAllMovies,
  getMovieById,
  getAllMoviesWithoutPagination,
  createMovie,
  updateMovie,
  deleteMovie,
  searchMovies,
};
