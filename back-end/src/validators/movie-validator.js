// src/validators/movie-validator.js

const Joi = require("joi");

const createMovieSchema = Joi.object({
  movie_name_english: Joi.string().min(1).max(255).required(),
  director: Joi.string().min(1).max(255).required(),
  actor: Joi.string().allow(null, "").optional(),
  content: Joi.string().min(1).required(),
  from_date: Joi.date().iso().required(),
  to_date: Joi.date().iso().greater(Joi.ref("from_date")).required(),
  trailer_url: Joi.string().uri().optional().allow(null, ""),
  poster_url: Joi.string().uri().optional().allow(null, ""),
  banner_url: Joi.string().uri().optional().allow(null, ""),
  duration: Joi.number().integer().min(1).max(500).required(),
  age_rating: Joi.string()
    .valid("G", "PG", "PG-13", "R", "NC-17", "NR")
    .required(),
  version_id: Joi.number().integer().required(),
  company_id: Joi.number().integer().required(),
  genres: Joi.array().items(Joi.number().integer()).min(1).required(),
});

const updateMovieSchema = Joi.object({
  movie_name_english: Joi.string().min(1).max(255),
  director: Joi.string().min(1).max(255),
  actor: Joi.string().min(1),
  content: Joi.string().min(1),
  from_date: Joi.date().iso(),
  to_date: Joi.date().iso().greater(Joi.ref("from_date")),
  trailer_url: Joi.string().uri().allow(null, ""),
  poster_url: Joi.string().uri().allow(null, ""),
  banner_url: Joi.string().uri().allow(null, ""),
  duration: Joi.number().integer().min(1).max(500),
  age_rating: Joi.string().valid("G", "PG", "PG-13", "R", "NC-17", "NR"),
  version_id: Joi.number().integer(),
  company_id: Joi.number().integer(),
  genres: Joi.array().items(Joi.number().integer()).min(1),
}).min(1);

const validateRequest = (schema) => (req, res, next) => {
  const { error } = schema.validate(req.body);
  if (error) {
    // Trả về lỗi theo chuẩn đã thống nhất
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

module.exports = {
  validateCreateMovie: validateRequest(createMovieSchema),
  validateUpdateMovie: validateRequest(updateMovieSchema),
};
