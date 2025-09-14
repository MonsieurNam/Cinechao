// src/validators/payment-validator.js
const Joi = require('joi');

const createVnpayPaymentSchema = Joi.object({
  invoiceId: Joi.string().uuid().required().messages({
    'string.base': 'Mã hóa đơn phải là chuỗi',
    'string.guid': 'Mã hóa đơn không đúng định dạng UUID',
    'any.required': 'Mã hóa đơn là bắt buộc',
  }),
  // Ngôn ngữ giao diện thanh toán, có thể là 'vn' hoặc 'en'
  locale: Joi.string().valid('vn', 'en').optional().default('vn'), 
});

const createMomoPaymentSchema = Joi.object({
  invoiceId: Joi.string().uuid().required().messages({
    'string.base': 'Mã hóa đơn phải là chuỗi',
    'string.guid': 'Mã hóa đơn không đúng định dạng UUID',
    'any.required': 'Mã hóa đơn là bắt buộc',
  }),
  // Ngôn ngữ giao diện thanh toán MoMo, có thể là 'vi' hoặc 'en'
  locale: Joi.string().valid('vi', 'en').optional().default('vi'),
});

module.exports = {
  createVnpayPaymentSchema,
  createMomoPaymentSchema,
};