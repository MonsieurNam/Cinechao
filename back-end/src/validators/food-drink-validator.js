// src/validators/food-drink-validator.js

const Joi = require("joi");

const createFoodDrinkSchema = Joi.object({
  foodDrinkName: Joi.string().max(255).required().messages({
    "string.base": "Product name must be a string",
    "string.max": "Product name must not exceed 255 characters",
    "any.required": "Product name is required",
  }),
  quantity: Joi.number().integer().min(0).required().messages({
    "number.base": "Quantity must be a number",
    "number.integer": "Quantity must be an integer",
    "number.min": "Quantity cannot be negative",
    "any.required": "Quantity is required",
  }),
  price: Joi.number().min(0).required().messages({
    "number.base": "Price must be a number",
    "number.min": "Price cannot be negative",
    "any.required": "Price is required",
  }),
  type: Joi.string().max(50).optional().allow(null, ""),
  status: Joi.number().integer().optional().allow(null),
  food_drink_url: Joi.string().max(500).optional().allow(null, "").messages({
    "string.base": "Image URL must be a string",
    "string.max": "Image URL must not exceed 500 characters",
  }),
});

const updateFoodDrinkSchema = Joi.object({
  foodDrinkName: Joi.string().max(255),
  quantity: Joi.number().integer().min(0),
  price: Joi.number().min(0),
  type: Joi.string().max(50).allow(null, ""),
  status: Joi.number().integer().allow(null),
  food_drink_url: Joi.string().max(500).allow(null, ""),
}).min(1); // Require at least 1 field to update

module.exports = {
  createFoodDrinkSchema,
  updateFoodDrinkSchema,
};
