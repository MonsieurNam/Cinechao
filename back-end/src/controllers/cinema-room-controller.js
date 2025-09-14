const cinemaRoomService = require("../services/cinema-room-service");
const { CinemaRoom } = require("../models");

/**
 * Lấy danh sách tất cả phòng chiếu
 */
const getAllCinemaRooms = async (req, res, next) => {
  try {
    const rooms = await CinemaRoom.findAll({
      attributes: ["cinema_room_id", "cinema_room_name"],
    });
    res.status(200).json({ success: true, data: rooms });
  } catch (error) {
    next(error);
  }
};

/**
 * Lấy chi tiết phòng chiếu theo ID (bao gồm seat_maps chi tiết)
 */
const getCinemaRoomById = async (req, res, next) => {
  try {
    const { id } = req.params;
    // Lấy thông tin phòng chiếu
    const cinemaRoom = await cinemaRoomService.getCinemaRoomById(id);
    if (!cinemaRoom) {
      return res.status(404).json({
        success: false,
        error: { message: `Không tìm thấy phòng chiếu với ID ${id}` },
      });
    }
    // Lấy seat_maps chi tiết (dạng mảng ghế)
    const seatMaps = await cinemaRoomService.getSeatMapsByRoomId(id);
    res.status(200).json({
      success: true,
      message: "Chi tiết phòng chiếu được lấy thành công",
      data: {
        cinema_room_id: cinemaRoom.cinema_room_id,
        cinema_room_name: cinemaRoom.cinema_room_name,
        seat_maps: seatMaps,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Lấy layout ghế của phòng chiếu
 */
const getCinemaRoomLayout = async (req, res, next) => {
  try {
    const { id } = req.params;
    const layout = await cinemaRoomService.getCinemaRoomLayout(id);

    if (!layout) {
      return res.status(404).json({
        success: false,
        error: { message: `Không tìm thấy phòng chiếu với ID ${id}` },
      });
    }

    res.status(200).json({
      success: true,
      message: "Layout ghế phòng chiếu được lấy thành công",
      data: layout,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Tạo phòng chiếu mới
 */
const createCinemaRoom = async (req, res, next) => {
  try {
    const newCinemaRoom = await cinemaRoomService.createCinemaRoom(req.body);
    res.status(201).json({
      success: true,
      message: "Phòng chiếu được tạo thành công",
      data: newCinemaRoom,
    });
  } catch (error) {
    if (error.name === "SequelizeUniqueConstraintError") {
      return res.status(409).json({
        success: false,
        error: { message: "Phòng chiếu đã tồn tại" },
      });
    }
    next(error);
  }
};

/**
 * Cập nhật thông tin phòng chiếu
 */
const updateCinemaRoom = async (req, res, next) => {
  try {
    const { id } = req.params;
    const updatedCinemaRoom = await cinemaRoomService.updateCinemaRoom(
      id,
      req.body
    );

    if (!updatedCinemaRoom) {
      return res.status(404).json({
        success: false,
        error: { message: `Không tìm thấy phòng chiếu với ID ${id}` },
      });
    }

    res.status(200).json({
      success: true,
      message: "Phòng chiếu được cập nhật thành công",
      data: updatedCinemaRoom,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Xóa phòng chiếu
 */
const deleteCinemaRoom = async (req, res, next) => {
  try {
    const { id } = req.params;
    const wasDeleted = await cinemaRoomService.deleteCinemaRoom(id);

    if (!wasDeleted) {
      return res.status(404).json({
        success: false,
        error: { message: `Không tìm thấy phòng chiếu với ID ${id}` },
      });
    }

    res.status(200).json({
      success: true,
      message: "Phòng chiếu được xóa thành công",
      data: null,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Lấy tất cả loại ghế
 */
const getAllSeatTypes = async (req, res, next) => {
  try {
    const seatTypes = await cinemaRoomService.getAllSeatTypes();
    res.status(200).json({
      success: true,
      message: "Danh sách loại ghế được lấy thành công",
      data: seatTypes,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Cập nhật thuộc tính của loại ghế liên quan đến một ghế cụ thể.
 * (Vẫn giữ nguyên chức năng này nhưng tên gọi rõ ràng hơn)
 */
const updateSeatTypePropertiesBySeatId = async (req, res, next) => {
  try {
    const { seatId } = req.params;
    const { seat_type_name, price } = req.body;

    const updatedSeatType =
      await cinemaRoomService.updateSeatTypePropertiesBySeatId(seatId, {
        seat_type_name,
        price,
      });

    if (!updatedSeatType) {
      return res.status(404).json({
        success: false,
        error: {
          message: `Không tìm thấy ghế với ID ${seatId} hoặc loại ghế liên quan`,
        },
      });
    }

    res.status(200).json({
      success: true,
      message: "Thuộc tính loại ghế được cập nhật thành công",
      data: updatedSeatType,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * HÀM MỚI: Cập nhật trực tiếp thuộc tính của một loại ghế bằng ID của loại ghế.
 */
const updateSeatTypeById = async (req, res, next) => {
  try {
    const { id } = req.params; // Đây là seat_type_id
    const { seat_type_name, price } = req.body;

    const updatedSeatType = await cinemaRoomService.updateSeatTypeById(
      id, // Sử dụng id từ params là seat_type_id
      { seat_type_name, price }
    );

    if (!updatedSeatType) {
      return res.status(404).json({
        success: false,
        error: { message: `Không tìm thấy loại ghế với ID ${id}` },
      });
    }

    res.status(200).json({
      success: true,
      message: "Loại ghế được cập nhật thành công",
      data: updatedSeatType,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * API cập nhật giá loại ghế theo seat_type_id
 */
const updateSeatTypePriceById = async (req, res, next) => {
  try {
    const { id } = req.params; // seat_type_id
    const { price } = req.body;
    const updatedSeatType = await cinemaRoomService.updateSeatTypeById(id, {
      price,
    });
    if (!updatedSeatType) {
      return res.status(404).json({
        success: false,
        error: { message: `Không tìm thấy loại ghế với ID ${id}` },
      });
    }
    res.status(200).json({
      success: true,
      message: "Giá loại ghế được cập nhật thành công",
      data: updatedSeatType,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAllCinemaRooms,
  getCinemaRoomById,
  getCinemaRoomLayout,
  createCinemaRoom,
  updateCinemaRoom,
  deleteCinemaRoom,
  getAllSeatTypes,
  updateSeatTypePropertiesBySeatId, // Export với tên rõ ràng hơn
  updateSeatTypeById, // Export hàm mới
  updateSeatTypePriceById, // Export hàm cập nhật giá loại ghế
};
