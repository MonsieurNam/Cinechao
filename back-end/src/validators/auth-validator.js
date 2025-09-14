const Joi = require("joi");

const loginSchema = Joi.object({
  username: Joi.string().min(3).max(50).required(),
  password: Joi.string().min(6).required(),
});

const registerSchema = Joi.object({
  username: Joi.string().min(3).max(50).alphanum().required(),
  password: Joi.string().min(6).max(50).required(),
  confirmPassword: Joi.string().valid(Joi.ref("password")).required(),
  fullName: Joi.string().min(2).max(100).required(),
  email: Joi.string().email().required(),
  phoneNumber: Joi.string()
    .pattern(/^[0-9]{10,11}$/)
    .optional()
    .allow(null, ""),
  address: Joi.string().max(255).optional().allow(null, ""),
});

const refreshTokenSchema = Joi.object({
  refreshToken: Joi.string().required(),
});

const forgotPasswordSchema = Joi.object({
  email: Joi.string().email().required(),
});

const resetPasswordSchema = Joi.object({
  email: Joi.string().email().required(),
  otp: Joi.string()
    .length(6)
    .pattern(/^[0-9]+$/)
    .required(),
  newPassword: Joi.string().min(6).max(50).required(),
  confirmPassword: Joi.string().valid(Joi.ref("newPassword")).required(),
});

const updateProfile = Joi.object({
  full_name: Joi.string().trim().min(2).max(100),
  phone_number: Joi.string()
    .trim()
    .pattern(/^[0-9]{10,12}$/)
    .allow(null, ""),
  address_detail: Joi.string().trim().max(255).allow(null, ""),
}).min(1);

const changePassword = Joi.object({
  currentPassword: Joi.string().required(),
  newPassword: Joi.string().min(6).required(),
  confirmPassword: Joi.string().required().valid(Joi.ref("newPassword")),
});

const validateRequest = (schema) => (req, res, next) => {
  const { error } = schema.validate(req.body);
  if (error) {
    return res.status(400).json({
      success: false,
      error: {
        message: "Validation Error",
        details: error.details.map((d) => d.message),
      },
    });
  }
  next();
};

const googleLoginSchema = Joi.object({
  idToken: Joi.string().required(),
});

module.exports = {
  register: validateRequest(registerSchema),
  login: validateRequest(loginSchema),
  refreshToken: validateRequest(refreshTokenSchema),
  forgotPassword: validateRequest(forgotPasswordSchema),
  resetPassword: validateRequest(resetPasswordSchema),
  updateProfile: validateRequest(updateProfile),
  changePassword: validateRequest(changePassword),
  googleLogin: validateRequest(googleLoginSchema),
};
