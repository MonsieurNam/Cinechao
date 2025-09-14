const { body, param, validationResult } = require("express-validator");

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
 * Validation cho việc tạo phòng chiếu mới
 */
const validateCreateCinemaRoom = [
  body("cinema_room_name")
    .trim()
    .notEmpty()
    .withMessage("Tên phòng chiếu không được để trống")
    .isLength({ min: 2, max: 100 })
    .withMessage("Tên phòng chiếu phải có độ dài từ 2 đến 100 ký tự"),
  handleValidationErrors,
];

/**
 * Validation cho việc cập nhật phòng chiếu
 */
const validateUpdateCinemaRoom = [
  param("id")
    .isInt({ min: 1 })
    .withMessage("ID phòng chiếu phải là số nguyên dương"),
  body("cinema_room_name")
    .optional()
    .trim()
    .notEmpty()
    .withMessage("Tên phòng chiếu không được để trống")
    .isLength({ min: 2, max: 100 })
    .withMessage("Tên phòng chiếu phải có độ dài từ 2 đến 100 ký tự"),
  handleValidationErrors,
];

/**
 * Validation cho việc lấy phòng chiếu theo ID
 */
const validateGetCinemaRoomById = [
  param("id")
    .isInt({ min: 1 })
    .withMessage("ID phòng chiếu phải là số nguyên dương"),
  handleValidationErrors,
];

/**
 * Validation cho việc xóa phòng chiếu
 */
const validateDeleteCinemaRoom = [
  param("id")
    .isInt({ min: 1 })
    .withMessage("ID phòng chiếu phải là số nguyên dương"),
  handleValidationErrors,
];

/**
 * Validation cho việc cập nhật thuộc tính loại ghế (tên, giá) thông qua ID ghế
 */
const validateUpdateSeatTypePropertiesBySeatId = [
  param("seatId")
    .isInt({ min: 1 })
    .withMessage("ID ghế phải là số nguyên dương"),
  body("seat_type_name")
    .optional()
    .trim()
    .notEmpty()
    .withMessage("Tên loại ghế không được để trống")
    .isLength({ min: 2, max: 50 })
    .withMessage("Tên loại ghế phải có độ dài từ 2 đến 50 ký tự"),
  body("price")
    .optional()
    .isFloat({ min: 0 })
    .withMessage("Giá phải là số dương hoặc 0"),
  body().custom((value, { req }) => {
    if (!req.body.seat_type_name && req.body.price === undefined) {
      throw new Error(
        "Phải cung cấp ít nhất 'seat_type_name' hoặc 'price' để cập nhật loại ghế."
      );
    }
    return true;
  }),
  handleValidationErrors,
];

/**
 * HÀM MỚI: Validation cho việc cập nhật trực tiếp loại ghế bằng ID loại ghế
 */
const validateUpdateSeatTypeById = [
  param("id") // Đổi tên param từ seatId thành id cho rõ ràng trong URL
    .isInt({ min: 1 })
    .withMessage("ID loại ghế phải là số nguyên dương"),
  body("seat_type_name")
    .optional()
    .trim()
    .notEmpty()
    .withMessage("Tên loại ghế không được để trống")
    .isLength({ min: 2, max: 50 })
    .withMessage("Tên loại ghế phải có độ dài từ 2 đến 50 ký tự"),
  body("price")
    .optional()
    .isFloat({ min: 0 })
    .withMessage("Giá phải là số dương hoặc 0"),
  body().custom((value, { req }) => {
    if (!req.body.seat_type_name && req.body.price === undefined) {
      throw new Error(
        "Phải cung cấp ít nhất 'seat_type_name' hoặc 'price' để cập nhật loại ghế."
      );
    }
    return true;
  }),
  handleValidationErrors,
];

/**
 * Validation cho việc cập nhật giá loại ghế (chỉ cập nhật price)
 */
const validateUpdateSeatTypePriceById = [
  param("id")
    .isInt({ min: 1 })
    .withMessage("ID loại ghế phải là số nguyên dương"),
  body("price")
    .exists()
    .withMessage("Giá phải được cung cấp")
    .isFloat({ min: 0 })
    .withMessage("Giá phải là số dương hoặc 0"),
  handleValidationErrors,
];

module.exports = {
  validateCreateCinemaRoom,
  validateUpdateCinemaRoom,
  validateGetCinemaRoomById,
  validateDeleteCinemaRoom,
  validateUpdateSeatTypePropertiesBySeatId, // Export với tên mới
  validateUpdateSeatTypeById, // Export validator mới
  validateUpdateSeatTypePriceById, // Export validator cập nhật giá loại ghế
};
