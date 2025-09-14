const Joi = require("joi");

const updateCurrentUser = Joi.object({
  full_name: Joi.string().trim().min(2).max(100),
  email: Joi.string().email(),
  phone_number: Joi.string()
    .trim()
    .pattern(/^[0-9]{10,11}$/)
    .allow(null, ""),
  address_detail: Joi.string().trim().max(255).allow(null, ""),
  // Ensure sensitive fields cannot be updated through this endpoint
  username: Joi.any().forbidden(),
  role_id: Joi.any().forbidden(),
  password: Joi.any().forbidden(),
  status: Joi.any().forbidden(),
}).min(1); // At least one field must be provided for an update

const createEmployee = Joi.object({
  username: Joi.string().trim().min(3).max(50).required(),
  password: Joi.string().min(6).max(50).required(),
});

module.exports = {
  updateCurrentUser,
  createEmployee,
};
