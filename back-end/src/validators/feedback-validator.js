// src/validators/feedback-validator.js

const Joi = require("joi");

const createFeedbackSchema = Joi.object({
  account_id: Joi.string().uuid().required().messages({
    "string.guid": "account_id không đúng định dạng UUID",
    "any.required": "account_id là bắt buộc",
  }),
  movie_id: Joi.string().uuid().required().messages({
    "string.guid": "movie_id không đúng định dạng UUID",
    "any.required": "movie_id là bắt buộc",
  }),
  rating: Joi.number().integer().min(1).max(5).required().messages({
    "number.min": "rating phải lớn hơn hoặc bằng 1",
    "number.max": "rating phải nhỏ hơn hoặc bằng 5",
    "any.required": "rating là bắt buộc",
  }),
  comment: Joi.string().max(1000).optional().allow(null, ""),
});

const updateFeedbackSchema = Joi.object({
  rating: Joi.number().integer().min(1).max(5),
  comment: Joi.string().max(1000).allow(null, ""),
}).min(1); // Yêu cầu có ít nhất một trường để cập nhật

module.exports = {
  createFeedbackSchema,
  updateFeedbackSchema,
};