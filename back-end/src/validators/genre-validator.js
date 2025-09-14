const Joi = require("joi");

const genreSchema = Joi.object({
  genresName: Joi.string().min(1).required(),
});

module.exports = genreSchema;
