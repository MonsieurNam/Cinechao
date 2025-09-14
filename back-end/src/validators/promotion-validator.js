const { body, param, validationResult } = require("express-validator");

const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      error: {
        message: "Dữ liệu không hợp lệ",
        details: errors.array(),
      },
    });
  }
  next();
};

const validateCreatePromotion = [
  body("promotion_code")
    .trim()
    .notEmpty()
    .withMessage("Mã khuyến mãi không được để trống"),
  body("title").trim().notEmpty().withMessage("Tiêu đề không được để trống"),
  body("discount_level")
    .isInt({ min: 1 })
    .withMessage("Mức giảm giá phải là số nguyên dương"),
  body("start_time")
    .notEmpty()
    .withMessage("Thời gian bắt đầu không được để trống")
    .isISO8601()
    .withMessage("Thời gian bắt đầu không hợp lệ"),
  body("end_time")
    .notEmpty()
    .withMessage("Thời gian kết thúc không được để trống")
    .isISO8601()
    .withMessage("Thời gian kết thúc không hợp lệ"),
  body("quantity")
    .isInt({ min: 1 })
    .withMessage("Số lượng phải là số nguyên dương"),
  handleValidationErrors,
];

const validateUpdatePromotion = [
  param("id").notEmpty().withMessage("ID không được để trống"),
  body("promotion_code")
    .optional()
    .trim()
    .notEmpty()
    .withMessage("Mã khuyến mãi không được để trống"),
  body("title")
    .optional()
    .trim()
    .notEmpty()
    .withMessage("Tiêu đề không được để trống"),
  body("discount_level")
    .optional()
    .isInt({ min: 1 })
    .withMessage("Mức giảm giá phải là số nguyên dương"),
  body("start_time")
    .optional()
    .isISO8601()
    .withMessage("Thời gian bắt đầu không hợp lệ"),
  body("end_time")
    .optional()
    .isISO8601()
    .withMessage("Thời gian kết thúc không hợp lệ"),
  body("quantity")
    .optional()
    .isInt({ min: 1 })
    .withMessage("Số lượng phải là số nguyên dương"),
  handleValidationErrors,
];

const validateDeletePromotion = [
  param("id").notEmpty().withMessage("ID không được để trống"),
  handleValidationErrors,
];

module.exports = {
  validateCreatePromotion,
  validateUpdatePromotion,
  validateDeletePromotion,
};
