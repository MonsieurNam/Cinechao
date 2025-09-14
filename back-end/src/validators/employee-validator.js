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

const validateCreateEmployee = [
  body("username")
    .trim()
    .notEmpty()
    .withMessage("Username is required")
    .isLength({ min: 4, max: 32 })
    .withMessage("Username must be 4-32 characters"),
  body("password")
    .notEmpty()
    .withMessage("Password is required")
    .isLength({ min: 6 })
    .withMessage("Password must be at least 6 characters"),
  body("email")
    .notEmpty()
    .withMessage("Email is required")
    .isEmail()
    .withMessage("Invalid email"),
  body("full_name").trim().notEmpty().withMessage("Full name is required"),
  body("phone_number")
    .notEmpty()
    .withMessage("Phone number is required")
    .isString()
    .withMessage("Invalid phone number"),
  body("address_detail")
    .optional({ nullable: true })
    .isString()
    .withMessage("Invalid address"),
  handleValidationErrors,
];

const validateUpdateEmployee = [
  param("id").notEmpty().withMessage("ID is required"),
  body("email").optional().isEmail().withMessage("Invalid email"),
  body("full_name").optional().isString().withMessage("Full name is required"),
  body("phone_number")
    .optional()
    .isString()
    .withMessage("Invalid phone number"),
  body("address_detail")
    .optional({ nullable: true })
    .isString()
    .withMessage("Invalid address"),
  handleValidationErrors,
];

const validateDeleteEmployee = [
  param("id").notEmpty().withMessage("ID không được để trống"),
  handleValidationErrors,
];

module.exports = {
  validateCreateEmployee,
  validateUpdateEmployee,
  validateDeleteEmployee,
};
