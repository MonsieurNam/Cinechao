const { ProductionCompany } = require("../models");

const getAllProductionCompanies = async (req, res, next) => {
  try {
    const companies = await ProductionCompany.findAll();
    res.status(200).json({ success: true, data: companies });
  } catch (error) {
    next(error);
  }
};

const createProductionCompany = async (req, res, next) => {
  try {
    const { company_name, address, phone, email } = req.body;
    if (!company_name)
      return res
        .status(400)
        .json({ success: false, message: "company_name is required" });
    const company = await ProductionCompany.create({
      company_name,
      address,
      phone,
      email,
    });
    res.status(201).json({ success: true, data: company });
  } catch (error) {
    next(error);
  }
};

module.exports = { getAllProductionCompanies, createProductionCompany };
