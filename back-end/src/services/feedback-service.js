// src/services/feedback-service.js (ĐÃ SỬA LỖI)

const { Feedback, Account, Movie } = require("../models");
const { Op } = require("sequelize");

/**
 * Lấy tất cả feedback (có thể phân trang và lọc theo phim)
 */
const getAllFeedbacks = async (options = {}) => {
  // [SỬA LỖI] Dùng parseInt để chuyển đổi các tham số từ query string
  const page = parseInt(options.page, 10) || 1;
  const limit = parseInt(options.limit, 10) || 10;
  const offset = (page - 1) * limit;

  const where = {};
  if (options.movie_id) {
    where.movie_id = options.movie_id;
  }

  const { count, rows } = await Feedback.findAndCountAll({
    where,
    limit: limit, // Giờ đã là một số nguyên
    offset: offset, // Giờ đã là một số nguyên
    include: [
      {
        model: Account,
        as: "account",
        attributes: ["account_id", "full_name"],
      },
      {
        model: Movie,
        as: "movie",
        attributes: ["movie_id", "movie_name_english"],
      },
    ],
    order: [["created_at", "DESC"]],
  });

  return {
    totalItems: count,
    totalPages: Math.ceil(count / limit),
    currentPage: page, // Giờ đã là một số nguyên
    feedbacks: rows,
  };
};

/**
 * Tạo một feedback mới
 */
const createFeedback = async (feedbackData) => {
  const existingFeedback = await Feedback.findOne({
    where: {
      account_id: feedbackData.account_id,
      movie_id: feedbackData.movie_id,
    },
  });

  if (existingFeedback) {
    const error = new Error("Bạn đã feedback cho bộ phim này rồi.");
    error.statusCode = 409;
    throw error;
  }

  const newFeedback = await Feedback.create(feedbackData);
  return newFeedback;
};

/**
 * Cập nhật một feedback
 */
const updateFeedback = async (feedback_id, updateData) => {
  const feedback = await Feedback.findByPk(feedback_id);
  if (!feedback) {
    return null;
  }
  await feedback.update(updateData);
  return feedback;
};

/**
 * Xóa một feedback
 */
const deleteFeedback = async (feedback_id) => {
  const feedback = await Feedback.findByPk(feedback_id);
  if (!feedback) {
    return false;
  }
  await feedback.destroy();
  return true;
};

module.exports = {
  getAllFeedbacks,
  createFeedback,
  updateFeedback,
  deleteFeedback,
};