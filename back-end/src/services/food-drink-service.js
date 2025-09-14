// src/services/food-drink-service.js

const { FoodDrink } = require("../models");
const { ApiError } = require("../utils/ApiError");

/**
 * Lấy tất cả sản phẩm (có phân trang)
 * @param {object} queryOptions - Tùy chọn { page, limit }
 * @returns {Promise<object>}
 */
const getAllFoodDrinks = async (queryOptions = {}) => {
  const page = parseInt(queryOptions.page, 10) || 1;
  const limit = parseInt(queryOptions.limit, 10) || 10;
  const offset = (page - 1) * limit;

  // [BỔ SUNG] Thêm điều kiện `where` để chỉ lấy sản phẩm đang hoạt động
  const { count, rows } = await FoodDrink.findAndCountAll({
    where: { status: 1 }, // Chỉ lấy những sản phẩm có status là 1
    limit,
    offset,
    order: [["foodDrinkId", "ASC"]],
  });

  return {
    totalItems: count,
    totalPages: Math.ceil(count / limit),
    currentPage: page,
    items: rows,
  };
};

/**
 * Lấy thông tin một sản phẩm theo ID
 * @param {number} id - ID của sản phẩm
 * @returns {Promise<FoodDrink>}
 */
const getFoodDrinkById = async (id) => {
  const foodDrink = await FoodDrink.findByPk(id);
  if (!foodDrink) {
    throw new ApiError(404, `Không tìm thấy sản phẩm với ID: ${id}`);
  }
  return foodDrink;
};

/**
 * Tạo mới một sản phẩm
 * @param {object} data - Dữ liệu sản phẩm (bao gồm food_drink_url nếu có)
 * @returns {Promise<FoodDrink>}
 */
const createFoodDrink = async (data) => {
  // Logic kiểm tra tên sản phẩm trùng lặp (tùy chọn)
  const existingProduct = await FoodDrink.findOne({
    where: { foodDrinkName: data.foodDrinkName },
  });
  if (existingProduct) {
    throw new ApiError(
      409,
      `Sản phẩm với tên '${data.foodDrinkName}' đã tồn tại.`
    );
  }
  return await FoodDrink.create(data);
};

/**
 * Cập nhật một sản phẩm
 * @param {number} id - ID của sản phẩm
 * @param {object} updateData - Dữ liệu cần cập nhật (có thể bao gồm food_drink_url)
 * @returns {Promise<FoodDrink>}
 */
const updateFoodDrink = async (id, updateData) => {
  const foodDrink = await getFoodDrinkById(id); // Tái sử dụng hàm getById để kiểm tra tồn tại
  await foodDrink.update(updateData);
  return foodDrink;
};

/**
 * [ĐÃ SỬA] Xóa mềm một sản phẩm bằng cách cập nhật status về 0
 * @param {number} id - ID của sản phẩm
 * @returns {Promise<boolean>}
 */
const deleteFoodDrink = async (id) => {
  // 1. Tìm sản phẩm bằng hàm getById để kiểm tra tồn tại
  const foodDrink = await getFoodDrinkById(id);

  // 2. Kiểm tra xem sản phẩm đã bị "xóa" chưa
  if (foodDrink.status === 0) {
    // Ném lỗi để thông báo rằng sản phẩm đã ở trạng thái ngưng bán
    throw new ApiError(
      409,
      `Sản phẩm với ID: ${id} đã được ngưng bán từ trước.`
    );
  }

  // 3. Thực hiện cập nhật trường status về 0
  await foodDrink.update({ status: 0 });

  // 4. Trả về true để báo hiệu thành công
  return true;
};

module.exports = {
  getAllFoodDrinks,
  getFoodDrinkById,
  createFoodDrink,
  updateFoodDrink,
  deleteFoodDrink,
};
