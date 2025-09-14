// src/validators/booking-validator.js
const Joi = require('joi');

// Schema cho việc giữ ghế
const holdSeatsSchema = Joi.object({
  showtimeId: Joi.number().integer().positive().required().messages({
    'any.required': 'Mã suất chiếu là bắt buộc.',
  }),
  seatIds: Joi.array().items(Joi.number().integer().positive()).min(1).required().messages({
    'array.min': 'Phải chọn ít nhất một ghế.',
    'any.required': 'Danh sách ghế là bắt buộc.',
  }),
});

// Schema cho việc xác nhận đặt vé
const confirmBookingSchema = Joi.object({
  showtimeId: Joi.number().integer().positive().required(),
  seatIds: Joi.array().items(Joi.number().integer().positive()).min(1).required(),
  // Các thông tin khác cho hóa đơn
  promotionId: Joi.string().uuid().allow(null, ''), // Cho phép null hoặc chuỗi rỗng
  useScore: Joi.number().integer().min(0).default(0),
  paymentMethod: Joi.string().required().valid('cash', 'credit-card', 'vnpay', 'momo'), // Enum các phương thức thanh toán
  // Thông tin về combo đồ ăn/nước uống (nếu có)
  foodAndDrinks: Joi.array().items(
    Joi.object({
      foodDrinkId: Joi.number().integer().positive().required(),
      quantity: Joi.number().integer().min(1).required(),
    })
  ).optional(),
});

// Schema cho việc đổi điểm thành vé
const convertScoreSchema = Joi.object({
    accountId: Joi.string().uuid().required(),
    showtimeId: Joi.number().integer().positive().required(),
    seatId: Joi.number().integer().positive().required(),
});


module.exports = {
  holdSeatsSchema,
  confirmBookingSchema,
  convertScoreSchema,
};