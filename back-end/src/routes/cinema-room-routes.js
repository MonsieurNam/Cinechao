const express = require("express");
const router = express.Router();

// Import controller và validator
const cinemaRoomController = require("../controllers/cinema-room-controller");
const {
  validateCreateCinemaRoom,
  validateUpdateCinemaRoom,
  validateGetCinemaRoomById,
  validateDeleteCinemaRoom,
  validateUpdateSeatTypePropertiesBySeatId, // Validator cho API cũ (update type via seatId)
  validateUpdateSeatTypeById, // Validator cho API mới (update type by typeId)
  validateUpdateSeatTypePriceById, // Validator cập nhật giá loại ghế
} = require("../validators/cinema-room-validator");
const { auth, authorize } = require("../middlewares/auth");

/**
 * @openapi
 * tags:
 *   name: Cinema Rooms
 *   description: API for managing cinema rooms and seat layouts
 */

// ===================================
// ==          ROUTES               ==
// ===================================

/**
 * @openapi
 * /api/cinemas:
 *   get:
 *     summary: Get all cinema rooms
 *     tags: [Cinema Rooms]
 *     responses:
 *       200:
 *         description: Successfully retrieved the list of cinema rooms.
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
 *                   example: "Danh sách phòng chiếu được lấy thành công"
 *                 data:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       cinema_room_id:
 *                         type: integer
 *                         example: 1
 *                       cinema_room_name:
 *                         type: string
 *                         example: "Phòng 1"
 */
router.get("/", cinemaRoomController.getAllCinemaRooms);

/**
 * @openapi
 * /api/cinemas/seat-types:
 *   get:
 *     summary: Get all seat types
 *     tags: [Cinema Rooms]
 *     responses:
 *       200:
 *         description: Successfully retrieved the list of seat types.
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
 *                   example: "Danh sách loại ghế được lấy thành công"
 *                 data:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       seat_type_id:
 *                         type: integer
 *                         example: 1
 *                       seat_type_name:
 *                         type: string
 *                         example: "Ghế thường"
 *                       price:
 *                         type: number
 *                         example: 50000
 */
router.get("/seat-types", cinemaRoomController.getAllSeatTypes);

/**
 * @openapi
 * /api/cinemas/{id}:
 *   get:
 *     summary: Get cinema room details with seat layout
 *     tags: [Cinema Rooms]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer, minimum: 1 }
 *         description: The ID of the cinema room to retrieve.
 *     responses:
 *       200:
 *         description: Cinema room details with seat layout.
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
 *                   example: "Chi tiết phòng chiếu được lấy thành công"
 *                 data:
 *                   type: object
 *                   properties:
 *                     cinema_room_id:
 *                       type: integer
 *                       example: 1
 *                     cinema_room_name:
 *                       type: string
 *                       example: "Phòng 1"
 *                     seat_maps:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           seat:
 *                             type: object
 *                             properties:
 *                               seat_id:
 *                                 type: integer
 *                                 example: 1
 *                               seat_code:
 *                                 type: string
 *                                 example: "A1"
 *                               seatType:
 *                                 type: object
 *                                 properties:
 *                                   seat_type_id:
 *                                     type: integer
 *                                     example: 1
 *                                   seat_type_name:
 *                                     type: string
 *                                     example: "Ghế thường"
 *                                   price:
 *                                     type: number
 *                                     example: 50000
 *       404:
 *         description: Cinema room not found.
 */
router.get(
  "/:id",
  validateGetCinemaRoomById,
  cinemaRoomController.getCinemaRoomById
);

/**
 * @openapi
 * /api/cinemas/{id}/layout:
 *   get:
 *     summary: Get cinema room seat layout
 *     tags: [Cinema Rooms]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer, minimum: 1 }
 *         description: The ID of the cinema room to get layout for.
 *     responses:
 *       200:
 *         description: Cinema room seat layout.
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
 *                   example: "Layout ghế phòng chiếu được lấy thành công"
 *                 data:
 *                   type: object
 *                   properties:
 *                     cinema_room_id:
 *                       type: integer
 *                       example: 1
 *                     cinema_room_name:
 *                       type: string
 *                       example: "Phòng 1"
 *                     seats:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           seat_id:
 *                             type: integer
 *                             example: 1
 *                           seat_code:
 *                             type: string
 *                             example: "A1"
 *                           seat_type:
 *                             type: object
 *                             properties:
 *                               seat_type_id:
 *                                 type: integer
 *                                 example: 1
 *                               seat_type_name:
 *                                 type: string
 *                                 example: "Ghế thường"
 *                               price:
 *                                 type: number
 *                                 example: 50000
 *                           status:
 *                             type: string
 *                             example: "available"
 *                           is_active:
 *                             type: boolean
 *                             example: true
 *       404:
 *         description: Cinema room not found.
 */
router.get(
  "/:id/layout",
  validateGetCinemaRoomById,
  cinemaRoomController.getCinemaRoomLayout
);

/**
 * @openapi
 * /api/cinemas:
 *   post:
 *     summary: Create a new cinema room (Admin access required)
 *     tags: [Cinema Rooms]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - cinema_room_name
 *             properties:
 *               cinema_room_name:
 *                 type: string
 *                 minLength: 2
 *                 maxLength: 100
 *                 example: "Phòng 1"
 *                 description: Name of the cinema room
 *     responses:
 *       201:
 *         description: Cinema room created successfully.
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
 *                   example: "Phòng chiếu được tạo thành công"
 *                 data:
 *                   type: object
 *                   properties:
 *                     cinema_room_id:
 *                       type: integer
 *                       example: 1
 *                     cinema_room_name:
 *                       type: string
 *                       example: "Phòng 1"
 *       400:
 *         description: Invalid data provided.
 *       401:
 *         description: Unauthorized.
 *       403:
 *         description: Forbidden.
 *       409:
 *         description: Cinema room already exists.
 */
router.post(
  "/",
  auth,
  authorize("admin"),
  validateCreateCinemaRoom,
  cinemaRoomController.createCinemaRoom
);

/**
 * @openapi
 * /api/cinemas/{id}:
 *   put:
 *     summary: Update cinema room information (Admin access required)
 *     tags: [Cinema Rooms]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer, minimum: 1 }
 *         description: The ID of the cinema room to update.
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               cinema_room_name:
 *                 type: string
 *                 minLength: 2
 *                 maxLength: 100
 *                 example: "Phòng 1 VIP"
 *                 description: New name for the cinema room
 *     responses:
 *       200:
 *         description: Cinema room updated successfully.
 *       400:
 *         description: Invalid data provided.
 *       401:
 *         description: Unauthorized.
 *       403:
 *         description: Forbidden.
 *       404:
 *         description: Cinema room not found.
 */
router.put(
  "/:id",
  auth,
  authorize("admin"),
  validateUpdateCinemaRoom,
  cinemaRoomController.updateCinemaRoom
);

/**
 * @openapi
 * /api/cinemas/{id}:
 *   delete:
 *     summary: Delete a cinema room (Admin access required)
 *     tags: [Cinema Rooms]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer, minimum: 1 }
 *         description: The ID of the cinema room to delete.
 *     responses:
 *       200:
 *         description: Cinema room deleted successfully.
 *       401:
 *         description: Unauthorized.
 *       403:
 *         description: Forbidden.
 *       404:
 *         description: Cinema room not found.
 */
router.delete(
  "/:id",
  auth,
  authorize("admin"),
  validateDeleteCinemaRoom,
  cinemaRoomController.deleteCinemaRoom
);

/**
 * @openapi
 * /api/cinemas/seats/{seatId}/type:
 *   put:
 *     summary: Update seat type properties for a specific seat's *associated type* (Admin access required)
 *     tags: [Cinema Rooms]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: seatId
 *         required: true
 *         schema: { type: integer, minimum: 1 }
 *         description: The ID of the *individual seat* whose associated seat type properties will be updated.
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               seat_type_name:
 *                 type: string
 *                 minLength: 2
 *                 maxLength: 50
 *                 example: "Ghế VIP Cao Cấp"
 *                 description: The new name for the seat type *associated with this seat*.
 *               price:
 *                 type: number
 *                 minimum: 0
 *                 example: 80000
 *                 description: The new price for the seat type *associated with this seat*.
 *     responses:
 *       200:
 *         description: Seat type properties updated successfully.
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
 *                   example: "Thuộc tính loại ghế được cập nhật thành công"
 *                 data:
 *                   type: object
 *                   properties:
 *                     seat_type_id:
 *                       type: integer
 *                       example: 2
 *                     seat_type_name:
 *                       type: string
 *                       example: "Ghế VIP Cao Cấp"
 *                     price:
 *                       type: number
 *                       example: 80000
 *       400:
 *         description: Invalid data provided (e.g., missing name/price, invalid format).
 *       401:
 *         description: Unauthorized.
 *       403:
 *         description: Forbidden.
 *       404:
 *         description: Seat or its associated seat type not found.
 */
router.put(
  "/seats/:seatId/type",
  auth,
  authorize("admin"),
  validateUpdateSeatTypePropertiesBySeatId, // Sử dụng validator mới cho chức năng này
  cinemaRoomController.updateSeatTypePropertiesBySeatId // Sử dụng controller mới cho chức năng này
);

/**
 * @openapi
 * /api/cinemas/seat-types/{id}:
 *   put:
 *     summary: Update seat type properties directly by seat type ID (Admin access required)
 *     tags: [Cinema Rooms]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer, minimum: 1 }
 *         description: The ID of the seat type to update (e.g., 1 for Standard, 2 for VIP).
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               seat_type_name:
 *                 type: string
 *                 minLength: 2
 *                 maxLength: 50
 *                 example: "Ghế Đôi Mới"
 *                 description: The new name for the seat type.
 *               price:
 *                 type: number
 *                 minimum: 0
 *                 example: 120000
 *                 description: The new price for the seat type.
 *     responses:
 *       200:
 *         description: Seat type updated successfully.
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
 *                   example: "Loại ghế được cập nhật thành công"
 *                 data:
 *                   type: object
 *                   properties:
 *                     seat_type_id:
 *                       type: integer
 *                       example: 3
 *                     seat_type_name:
 *                       type: string
 *                       example: "Ghế Đôi Mới"
 *                     price:
 *                       type: number
 *                       example: 120000
 *       400:
 *         description: Invalid data provided.
 *       401:
 *         description: Unauthorized.
 *       403:
 *         description: Forbidden.
 *       404:
 *         description: Seat type not found.
 */
router.put(
  "/seat-types/:id", // Endpoint mới, sử dụng ":id" để chỉ seat_type_id
  auth,
  authorize("admin"),
  validateUpdateSeatTypeById, // Validator mới
  cinemaRoomController.updateSeatTypeById // Controller mới
);

/**
 * @openapi
 * /api/cinemas/seat-types/{id}/price:
 *   put:
 *     summary: Update price of seat type by seat type ID (Admin access required)
 *     tags: [Cinema Rooms]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer, minimum: 1 }
 *         description: The ID of the seat type to update price for.
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               price:
 *                 type: number
 *                 minimum: 0
 *                 example: 120000
 *                 description: The new price for the seat type.
 *     responses:
 *       200:
 *         description: Seat type price updated successfully.
 *       400:
 *         description: Invalid data provided.
 *       401:
 *         description: Unauthorized.
 *       403:
 *         description: Forbidden.
 *       404:
 *         description: Seat type not found.
 */
router.put(
  "/seat-types/:id/price",
  auth,
  authorize("admin"),
  validateUpdateSeatTypePriceById,
  cinemaRoomController.updateSeatTypePriceById
);

module.exports = router;
