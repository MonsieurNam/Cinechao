// src/middlewares/validation.js (Đã sửa và hoàn thiện)
const Joi = require("joi");
const { ApiError } = require("../utils/ApiError");

/**
 * Middleware factory để tạo ra một hàm validation dựa trên schema của Joi.
 * @param {Joi.Schema} schema - Schema của Joi để validate.
 * @returns {function} - Một Express middleware.
 */
module.exports = (schema) => (req, res, next) => {
  const { error } = schema.validate(req.body, {
    abortEarly: false,
    allowUnknown: true,
  });

  if (error) {
    const errorMessage = error.details
      .map((detail) => detail.message)
      .join(", ");
    return next(new ApiError(400, `Validation failed: ${errorMessage}`));
  }
  next();
};
