// src/controllers/feedback-controller.js

const feedbackService = require("../services/feedback-service");

const getAllFeedbacks = async (req, res, next) => {
  try {
    const options = {
      page: req.query.page,
      limit: req.query.limit,
      movie_id: req.query.movie_id, // Cho phép lọc theo phim
    };
    const result = await feedbackService.getAllFeedbacks(options);
    res.status(200).json({ success: true, ...result });
  } catch (error) {
    next(error);
  }
};

const createFeedback = async (req, res, next) => {
  try {
    const newFeedback = await feedbackService.createFeedback(req.body);
    res.status(201).json({ success: true, data: newFeedback });
  } catch (error) {
    next(error);
  }
};

const updateFeedback = async (req, res, next) => {
  try {
    const { id } = req.params;
    const updatedFeedback = await feedbackService.updateFeedback(id, req.body);
    if (!updatedFeedback) {
      return res.status(404).json({ success: false, message: "Feedback không tồn tại." });
    }
    res.status(200).json({ success: true, data: updatedFeedback });
  } catch (error) {
    next(error);
  }
};

const deleteFeedback = async (req, res, next) => {
  try {
    const { id } = req.params;
    const wasDeleted = await feedbackService.deleteFeedback(id);
    if (!wasDeleted) {
      return res.status(404).json({ success: false, message: "Feedback không tồn tại." });
    }
    res.status(200).json({ success: true, message: "Xóa feedback thành công." });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAllFeedbacks,
  createFeedback,
  updateFeedback,
  deleteFeedback,
};