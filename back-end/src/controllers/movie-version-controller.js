const { MovieVersion } = require("../models");

const getAllMovieVersions = async (req, res, next) => {
  try {
    const versions = await MovieVersion.findAll();
    res.status(200).json({ success: true, data: versions });
  } catch (error) {
    next(error);
  }
};

module.exports = { getAllMovieVersions };
