const { query, validationResult } = require("express-validator");

/**
 * Middleware để xử lý kết quả validation
 */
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

/**
 * Validation cho API Get Top Movies
 */
const validateGetTopMovies = [
  query("limit")
    .optional()
    .isInt({ min: 1 })
    .withMessage("Limit phải là số nguyên dương"),
  handleValidationErrors,
];

// Bạn có thể thêm các validation cho 'from' và 'to' ở đây nếu muốn kiểm tra định dạng ngày
// Ví dụ:
/*
const validateDateRange = [
  query("from")
    .optional()
    .isISO8601()
    .toDate()
    .withMessage("Ngày 'from' phải ở định dạng YYYY-MM-DD"),
  query("to")
    .optional()
    .isISO8601()
    .toDate()
    .withMessage("Ngày 'to' phải ở định dạng YYYY-MM-DD"),
  // Có thể thêm custom validation để đảm bảo 'from' <= 'to'
  handleValidationErrors,
];
*/

module.exports = {
  validateGetTopMovies,
  // validateDateRange, // Uncomment nếu bạn thêm
};