// src/controllers/showtime-controller.js
const showtimeService = require("../services/showtime-service");

/**
 * Lấy danh sách suất chiếu
 */
// const getShowtimes = async (req, res, next) => {
//   try {
//     const options = {
//       page: parseInt(req.query.page) || 1,
//       limit: parseInt(req.query.limit) || 10,
//       movieId: req.query.movieId,
//       cinemaRoomId: req.query.cinemaRoomId,
//       date: req.query.date,
//     };
//     const data = await showtimeService.getAllShowtimes(options);
//     res.status(200).json({
//       success: true,
//       message: "Lấy danh sách suất chiếu thành công.",
//       data,
//     });
//   } catch (error) {
//     next(error);
//   }
// };

/**
 * Lấy danh sách suất chiếu phân trang
 */
const getPaginatedShowtimes = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const data = await showtimeService.getPaginatedShowtimes(page, limit);
    res.status(200).json({
      success: true,
      message: "Successfully retrieved paginated list of showtimes.",
      data,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Lấy danh sách suất chiếu theo movieId
 */
const getShowtimesByMovieId = async (req, res, next) => {
  try {
    const { movieId } = req.params;
    const data = await showtimeService.getShowtimesByMovieId(movieId);
    res.status(200).json({
      success: true,
      message: "Successfully retrieved showtimes for the specified movie.",
      data,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Lấy danh sách suất chiếu theo ngày
 */
const getShowtimesByDate = async (req, res, next) => {
  try {
    const { date } = req.query;
    const data = await showtimeService.getShowtimesByDate(date);
    res.status(200).json({
      success: true,
      message: "Successfully retrieved showtimes for the specified date.",
      data,
    });
  } catch (error) {
    next(error);
  }
};

// /**
//  * Lấy danh sách suất chiếu theo khung giờ cụ thể
//  */
// const getShowtimesByTimeSlot = async (req, res, next) => {
//   try {
//     const { timeSlot, date } = req.query;

//     if (!timeSlot || !date) {
//       return res.status(400).json({
//         success: false,
//         message: "Thiếu thông tin timeSlot hoặc date",
//       });
//     }

//     const data = await showtimeService.getShowtimesByTimeSlot(timeSlot, date);
//     res.status(200).json({
//       success: true,
//       message: "Lấy danh sách suất chiếu theo khung giờ thành công.",
//       data,
//     });
//   } catch (error) {
//     next(error);
//   }
// };

/**
 * Tạo mới suất chiếu
 */
const createShowtime = async (req, res, next) => {
  try {
    // Chuyển đổi req.body sang snake_case
    const { movieId, cinemaRoomId, date, startTime, endTime } = req.body;
    const newShowtime = await showtimeService.createShowtime({
      movie_id: movieId,
      cinema_room_id: cinemaRoomId,
      date,
      start_time: startTime,
      end_time: endTime,
    });
    res.status(201).json({
      success: true,
      message: "Tạo mới suất chiếu thành công.",
      data: newShowtime,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Cập nhật suất chiếu
 */
const updateShowtime = async (req, res, next) => {
  try {
    const { id } = req.params;
    // Chuyển đổi req.body sang snake_case
    const { movieId, cinemaRoomId, date, startTime, endTime } = req.body;
    const updateData = {};
    if (movieId) updateData.movie_id = movieId;
    if (cinemaRoomId) updateData.cinema_room_id = cinemaRoomId;
    if (date) updateData.date = date;
    if (startTime) updateData.start_time = startTime;
    if (endTime) updateData.end_time = endTime;
    const updatedShowtime = await showtimeService.updateShowtime(
      id,
      updateData
    );
    res.status(200).json({
      success: true,
      message: "Cập nhật suất chiếu thành công.",
      data: updatedShowtime,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Xóa suất chiếu
 */
const deleteShowtime = async (req, res, next) => {
  try {
    const { id } = req.params;
    await showtimeService.deleteShowtime(id);
    res.status(200).json({
      success: true,
      message: "Showtime deleted successfully.",
      data: null,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  // getShowtimes,
  getPaginatedShowtimes,
  getShowtimesByMovieId,
  getShowtimesByDate,
  // getShowtimesByTimeSlot,
  createShowtime,
  updateShowtime,
  deleteShowtime,
};
