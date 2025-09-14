// src/routes/food-drink-routes.js

const express = require("express");
const router = express.Router();
const foodDrinkController = require("../controllers/food-drink-controller");
const validate = require("../middlewares/validation");
const {
  createFoodDrinkSchema,
  updateFoodDrinkSchema,
} = require("../validators/food-drink-validator");

/**
 * @swagger
 * tags:
 *   name: FoodAndDrinks
 *   description: API để quản lý đồ ăn và thức uống
 */

/**
 * @swagger
 * /api/food-drinks:
 *   get:
 *     summary: Lấy danh sách sản phẩm (có phân trang)
 *     tags: [FoodAndDrinks]
 *     parameters:
 *       - in: query
 *         name: page
 *         schema: { type: integer, default: 1 }
 *       - in: query
 *         name: limit
 *         schema: { type: integer, default: 10 }
 *     responses:
 *       200:
 *         description: Danh sách sản phẩm.
 */
router.get("/", foodDrinkController.getAllFoodDrinks);

/**
 * @swagger
 * /api/food-drinks/{id}:
 *   get:
 *     summary: Lấy thông tin một sản phẩm theo ID
 *     tags: [FoodAndDrinks]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *         description: ID của sản phẩm.
 *     responses:
 *       200:
 *         description: Chi tiết sản phẩm.
 *       404:
 *         description: Không tìm thấy sản phẩm.
 */
router.get("/:id", foodDrinkController.getFoodDrinkById);

/**
 * @swagger
 * /api/food-drinks:
 *   post:
 *     summary: Tạo một sản phẩm mới
 *     tags: [FoodAndDrinks]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               foodDrinkName:
 *                 type: string
 *                 description: Tên của sản phẩm
 *                 example: "Nước ngọt Pepsi"
 *               quantity:
 *                 type: integer
 *                 description: Số lượng tồn kho
 *                 example: 150
 *               price:
 *                 type: number
 *                 description: Giá bán (đơn vị USD)
 *                 example: 1.25
 *               type:
 *                 type: string
 *                 description: "Loại sản phẩm (VD: Popcorn, Drink, Combo, Snack)"
 *                 example: "Drink"
 *               status:
 *                 type: integer
 *                 description: "Trạng thái (VD: 1 = Đang bán, 0 = Ngưng bán)"
 *                 example: 1
 *               food_drink_url:
 *                 type: string
 *                 description: Đường dẫn ảnh sản phẩm (URL)
 *                 example: "https://res.cloudinary.com/demo/image/upload/sample.jpg"
 *             required:
 *               - foodDrinkName
 *               - quantity
 *               - price
 *     responses:
 *       201:
 *         description: Tạo sản phẩm thành công.
 *       400:
 *         description: Dữ liệu không hợp lệ.
 *       409:
 *         description: Tên sản phẩm đã tồn tại.
 */
router.post(
  "/",
  validate(createFoodDrinkSchema),
  foodDrinkController.createFoodDrink
);

/**
 * @swagger
 * /api/food-drinks/{id}:
 *   put:
 *     summary: Cập nhật một sản phẩm
 *     tags: [FoodAndDrinks]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *         description: ID của sản phẩm cần cập nhật
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             description: Cung cấp các trường cần cập nhật. Các trường không cung cấp sẽ được giữ nguyên.
 *             properties:
 *               foodDrinkName:
 *                 type: string
 *                 example: "Bắp rang bơ vị phô mai (Lớn)"
 *               quantity:
 *                 type: integer
 *                 example: 80
 *               price:
 *                 type: number
 *                 example: 2.00
 *               type:
 *                 type: string
 *                 example: "Popcorn"
 *               status:
 *                 type: integer
 *                 example: 1
 *               food_drink_url:
 *                 type: string
 *                 example: "https://res.cloudinary.com/demo/image/upload/sample.jpg"
 *     responses:
 *       200:
 *         description: Cập nhật thành công.
 *       404:
 *         description: Không tìm thấy sản phẩm.
 */
router.put(
  "/:id",
  validate(updateFoodDrinkSchema),
  foodDrinkController.updateFoodDrink
);

/**
 * @swagger
 * /api/food-drinks/{id}:
 *   delete:
 *     summary: Xóa một sản phẩm
 *     tags: [FoodAndDrinks]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *         description: ID của sản phẩm cần xóa
 *     responses:
 *       200:
 *         description: Xóa thành công.
 *       404:
 *         description: Không tìm thấy sản phẩm.
 */
router.delete("/:id", foodDrinkController.deleteFoodDrink);

module.exports = router;
