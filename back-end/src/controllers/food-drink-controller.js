// src/controllers/food-drink-controller.js

const foodDrinkService = require("../services/food-drink-service");

const getAllFoodDrinks = async (req, res, next) => {
  try {
    const result = await foodDrinkService.getAllFoodDrinks(req.query);
    res.status(200).json({
      success: true,
      message: "Lấy danh sách sản phẩm thành công.",
      data: result.items,
      pagination: {
        totalItems: result.totalItems,
        totalPages: result.totalPages,
        currentPage: result.currentPage,
      },
    });
  } catch (error) {
    next(error);
  }
};

const getFoodDrinkById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const foodDrink = await foodDrinkService.getFoodDrinkById(id);
    res.status(200).json({
      success: true,
      message: "Lấy thông tin sản phẩm thành công.",
      data: foodDrink,
    });
  } catch (error) {
    next(error);
  }
};

const createFoodDrink = async (req, res, next) => {
  try {
    const newFoodDrink = await foodDrinkService.createFoodDrink(req.body);
    res.status(201).json({
      success: true,
      message: "Tạo sản phẩm mới thành công.",
      data: newFoodDrink, // data sẽ bao gồm food_drink_url nếu có
    });
  } catch (error) {
    next(error);
  }
};

const updateFoodDrink = async (req, res, next) => {
  try {
    const { id } = req.params;
    const updatedFoodDrink = await foodDrinkService.updateFoodDrink(
      id,
      req.body
    );
    res.status(200).json({
      success: true,
      message: "Cập nhật sản phẩm thành công.",
      data: updatedFoodDrink, // data sẽ bao gồm food_drink_url nếu có
    });
  } catch (error) {
    next(error);
  }
};

const deleteFoodDrink = async (req, res, next) => {
  try {
    const { id } = req.params;
    await foodDrinkService.deleteFoodDrink(id);
    res.status(200).json({
      success: true,
      message: "Xóa sản phẩm thành công.",
      data: null,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAllFoodDrinks,
  getFoodDrinkById,
  createFoodDrink,
  updateFoodDrink,
  deleteFoodDrink,
};
