const Joi = require("joi");

const productionCompanySchema = Joi.object({
  company_name: Joi.string().min(1).required(),
  address: Joi.string().allow(null, "").optional(),
  phone: Joi.string().allow(null, "").optional(),
  email: Joi.string().allow(null, "").optional(),
});

module.exports = productionCompanySchema;
