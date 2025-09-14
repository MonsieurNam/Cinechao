const { Genres } = require("../models");

const getAllGenres = async (req, res, next) => {
  try {
    const genres = await Genres.findAll();
    res.status(200).json({ success: true, data: genres });
  } catch (error) {
    next(error);
  }
};

const createGenre = async (req, res, next) => {
  try {
    const { genresName } = req.body;
    if (!genresName)
      return res
        .status(400)
        .json({ success: false, message: "genresName is required" });
    // Kiểm tra trùng tên (không phân biệt hoa thường)
    const existed = await Genres.findOne({
      where: { genresName: genresName.trim() },
    });
    if (existed) {
      return res
        .status(409)
        .json({ success: false, message: "Genre name already exists" });
    }
    const genre = await Genres.create({ genresName });
    res.status(201).json({ success: true, data: genre });
  } catch (error) {
    next(error);
  }
};

module.exports = { getAllGenres, createGenre };
