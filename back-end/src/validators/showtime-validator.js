// src/validators/showtime-validator.js (Đã sửa lại date validation)
const Joi = require("joi");

const timeRegex = /^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/;
// Thêm regex cho ngày
const dateRegex = /^\d{4}-\d{2}-\d{2}$/;

const createShowtimeSchema = Joi.object({
  movie_id: Joi.string().uuid().required().messages({
    "string.guid": "Mã phim không đúng định dạng UUID",
    "any.required": "Mã phim là bắt buộc",
  }),
  cinema_room_id: Joi.number().integer().positive().required().messages({
    "number.positive": "Mã phòng chiếu phải là số dương",
    "any.required": "Mã phòng chiếu là bắt buộc",
  }),
  date: Joi.string().pattern(dateRegex).required().messages({
    "string.pattern.base": "Định dạng ngày chiếu phải là YYYY-MM-DD",
    "any.required": "Ngày chiếu là bắt buộc",
  }),
  start_time: Joi.string().pattern(timeRegex).required().messages({
    "string.pattern.base": "Định dạng giờ bắt đầu phải là HH:mm",
    "any.required": "Giờ bắt đầu là bắt buộc",
  }),
  end_time: Joi.string().pattern(timeRegex).required().messages({
    "string.pattern.base": "Định dạng giờ kết thúc phải là HH:mm",
    "any.required": "Giờ kết thúc là bắt buộc",
  }),
});

const updateShowtimeSchema = Joi.object({
  movie_id: Joi.string().uuid(),
  cinema_room_id: Joi.number().integer().positive(),
  date: Joi.string().pattern(dateRegex).messages({
    "string.pattern.base": "Định dạng ngày chiếu phải là YYYY-MM-DD",
  }),
  start_time: Joi.string().pattern(timeRegex).messages({
    "string.pattern.base": "Định dạng giờ bắt đầu phải là HH:mm",
  }),
  end_time: Joi.string().pattern(timeRegex).messages({
    "string.pattern.base": "Định dạng giờ kết thúc phải là HH:mm",
  }),
}).min(1);

module.exports = {
  createShowtimeSchema,
  updateShowtimeSchema,
};
