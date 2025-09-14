const movieService = require("../services/movie-service");

/**
 * Lấy danh sách phim active
 */
const getAllMovies = async (req, res, next) => {
  try {
    const result = await movieService.getAllMovies(req.query);
    res.status(200).json({
      success: true,
      message: "Active movies retrieved successfully",
      data: result.movies,
      pagination: {
        totalItems: result.totalItems,
        totalPages: result.totalPages,
        currentPage: result.currentPage,
      },
    });
  } catch (error) {
    next(error); // Chuyển lỗi cho middleware xử lý lỗi
  }
};

/**
 * Lấy chi tiết một phim active
 */
const getMovieById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const movie = await movieService.getMovieById(id);

    if (!movie) {
      return res.status(404).json({
        success: false,
        error: { message: `Active movie with id ${id} not found` },
      });
    }

    res.status(200).json({
      success: true,
      message: "Active movie details retrieved successfully",
      data: movie,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Tạo phim mới
 */
const createMovie = async (req, res, next) => {
  try {
    const newMovie = await movieService.createMovie(req.body);
    res.status(201).json({
      success: true,
      message: "Movie created successfully",
      data: newMovie,
    });
  } catch (error) {
    // Xử lý lỗi unique constraint từ Sequelize
    if (error.name === "SequelizeUniqueConstraintError") {
      return res.status(409).json({
        success: false,
        error: { message: "Movie already exists" },
      });
    }
    next(error);
  }
};

/**
 * Cập nhật thông tin phim
 */
const updateMovie = async (req, res, next) => {
  try {
    const { id } = req.params;
    const updatedMovie = await movieService.updateMovie(id, req.body);

    if (!updatedMovie) {
      return res.status(404).json({
        success: false,
        error: { message: `Movie with id ${id} not found` },
      });
    }

    res.status(200).json({
      success: true,
      message: "Movie updated successfully",
      data: updatedMovie,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Xoá một phim
 */
const deleteMovie = async (req, res, next) => {
  try {
    const { id } = req.params;
    const wasDeleted = await movieService.deleteMovie(id);

    if (!wasDeleted) {
      return res.status(404).json({
        success: false,
        error: { message: `Movie with id ${id} not found` },
      });
    }

    // Status 204 No Content không trả về body, nên dùng 200 để có message
    res.status(200).json({
      success: true,
      message: "Movie deleted successfully",
      data: null,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Lấy tất cả phim active (không phân trang)
 */
const getAllMoviesWithoutPagination = async (req, res, next) => {
  try {
    const movies = await movieService.getAllMoviesWithoutPagination();
    res.status(200).json({
      success: true,
      message: "All active movies retrieved successfully",
      data: movies,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * [MỚI] Xử lý request tìm kiếm phim
 */
const searchMovies = async (req, res, next) => {
  try {
    const { q } = req.query; // Lấy chuỗi tìm kiếm từ query param 'q'
    if (!q || q.trim() === '') {
      return res.status(400).json({
        success: false,
        error: { message: "Search query 'q' is required." },
      });
    }

    const movies = await movieService.searchMovies(q);

    res.status(200).json({
      success: true,
      message: "Movies searched successfully",
      data: movies,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAllMovies,
  getAllMoviesWithoutPagination,
  getMovieById,
  createMovie,
  updateMovie,
  deleteMovie,
  searchMovies,
};
