const adminMovieService = require("../services/admin-movie-service");

const getAllMovies = async (req, res, next) => {
  try {
    const movies = await adminMovieService.getAllMovies();
    res.status(200).json({ success: true, data: movies });
  } catch (error) {
    next(error);
  }
};

const getMovieDetails = async (req, res, next) => {
  try {
    const { movieId } = req.params;
    const movie = await adminMovieService.getMovieDetails(movieId);
    if (!movie)
      return res
        .status(404)
        .json({ success: false, message: "Movie not found" });
    res.status(200).json({ success: true, data: movie });
  } catch (error) {
    next(error);
  }
};

const createMovie = async (req, res, next) => {
  try {
    const movie = await adminMovieService.createMovie(req.body);
    res.status(201).json({ success: true, data: movie });
  } catch (error) {
    next(error);
  }
};

const addMovieShowtimes = async (req, res, next) => {
  try {
    const { movieId, showtimes } = req.body;
    if (!movieId || !Array.isArray(showtimes)) {
      return res.status(400).json({
        success: false,
        message: "movieId và showtimes (array) là bắt buộc",
      });
    }
    const result = await adminMovieService.addMovieShowtimes(
      movieId,
      showtimes
    );
    res.status(200).json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
};

const getShowtimesByMovie = async (req, res, next) => {
  try {
    const { movieId } = req.params;
    const data = await adminMovieService.getShowtimesByMovie(movieId);
    res.status(200).json({ success: true, data });
  } catch (error) {
    next(error);
  }
};

const updateShowtime = async (req, res, next) => {
  try {
    const { showtimeId } = req.params;
    const data = await adminMovieService.updateShowtime(showtimeId, req.body);
    if (data && typeof data === "object" && data.error) {
      return res
        .status(400)
        .json({ success: false, error: { message: data.error } });
    }
    res.status(200).json({ success: true, data });
  } catch (error) {
    next(error);
  }
};

const deleteShowtime = async (req, res, next) => {
  try {
    const { showtimeId } = req.params;
    await adminMovieService.deleteShowtime(showtimeId);
    res.status(200).json({ success: true });
  } catch (error) {
    next(error);
  }
};

const updateMovie = async (req, res, next) => {
  try {
    const { movieId } = req.params;
    const movie = await adminMovieService.updateMovie(movieId, req.body);
    res.status(200).json({ success: true, data: movie });
  } catch (error) {
    next(error);
  }
};

const deleteMovie = async (req, res, next) => {
  try {
    const { movieId } = req.params;
    await adminMovieService.deleteMovie(movieId);
    res
      .status(200)
      .json({ success: true, message: "Movie đã được ẩn thành công" });
  } catch (error) {
    next(error);
  }
};

const getAllMoviesWithStatus = async (req, res, next) => {
  try {
    const movies = await adminMovieService.getAllMoviesWithStatus();
    res.status(200).json({ success: true, data: movies });
  } catch (error) {
    next(error);
  }
};

const restoreMovie = async (req, res, next) => {
  try {
    const { movieId } = req.params;
    await adminMovieService.restoreMovie(movieId);
    res
      .status(200)
      .json({ success: true, message: "Movie đã được khôi phục thành công" });
  } catch (error) {
    next(error);
  }
};

// Lấy genresId từ genresName
const getGenreByName = async (req, res) => {
  try {
    const { name } = req.query;
    if (!name) return res.status(400).json({ message: "Missing name" });
    const genre = await req.db.Genre.findOne({ where: { genresName: name } });
    if (!genre) return res.status(404).json({ message: "Not found" });
    res.json({ genresId: genre.genresId, genresName: genre.genresName });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Lấy company_id từ company_name
const getProductionCompanyByName = async (req, res) => {
  try {
    const { name } = req.query;
    if (!name) return res.status(400).json({ message: "Missing name" });
    const company = await req.db.ProductionCompany.findOne({
      where: { company_name: name },
    });
    if (!company) return res.status(404).json({ message: "Not found" });
    res.json({
      company_id: company.company_id,
      company_name: company.company_name,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const getAllShowtimesForCalendar = async (req, res, next) => {
  try {
    const data = await adminMovieService.getAllShowtimesForCalendar();
    res.status(200).json({ success: true, data });
  } catch (error) {
    next(error);
  }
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
  getGenreByName,
  getProductionCompanyByName,
  getAllShowtimesForCalendar,
};
