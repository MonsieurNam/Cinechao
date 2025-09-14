// src/routes/search-routes.js

const express = require('express');
const router = express.Router();
const { searchMovies } = require('../controllers/searchController');

/**
 * @swagger
 * tags:
 *   name: Search
 *   description: API cho chức năng tìm kiếm phim
 */

/**
 * @swagger
 * /api/search:
 *   get:
 *     summary: Tìm kiếm phim theo từ khóa
 *     tags: [Search]
 *     description: |
 *       Thực hiện tìm kiếm mờ (fuzzy search) trên các trường: tên phim, đạo diễn, diễn viên và nội dung.
 *       Kết quả được sắp xếp theo độ liên quan.
 *     parameters:
 *       - in: query
 *         name: q
 *         schema:
 *           type: string
 *         required: true
 *         description: Từ khóa tìm kiếm.
 *         example: "dark kniht"
 *     responses:
 *       200:
 *         description: Một mảng các bộ phim phù hợp.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: "Tìm thấy 1 kết quả cho từ khóa \"dark kniht\"."
 *                 data:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       id:
 *                         type: string
 *                         example: "189F9C5E-B2A9-437F-89C5-FB41ADA4E809"
 *                       score:
 *                         type: number
 *                         example: 5.432
 *                       movie_name_english:
 *                         type: string
 *                         example: "The Dark Knight"
 *                       director:
 *                         type: string
 *                         example: "Christopher Nolan"
 *       400:
 *         description: Bad Request - Thiếu tham số 'q'.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: false
 *                 message:
 *                   type: string
 *                   example: "Vui lòng cung cấp từ khóa tìm kiếm (ví dụ: /api/search?q=ten_phim)."
 */
router.get('/', searchMovies);

module.exports = router;