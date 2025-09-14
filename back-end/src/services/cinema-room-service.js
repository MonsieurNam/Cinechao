const { CinemaRoom, SeatMap, Seat, SeatType } = require("../models");
const { sequelize } = require("../config/database");

/**
 * Lấy danh sách tất cả phòng chiếu
 */
const getAllCinemaRooms = async () => {
  const cinemaRooms = await CinemaRoom.findAll({
    include: [
      {
        model: SeatMap,
        as: "seat_maps",
        include: [
          {
            model: Seat,
            as: "seat",
            include: [
              {
                model: SeatType,
                as: "seatType",
              },
            ],
          },
        ],
      },
    ],
    order: [["cinema_room_id", "ASC"]],
  });

  return cinemaRooms;
};

/**
 * Lấy chi tiết phòng chiếu theo ID
 */
const getCinemaRoomById = async (cinemaRoomId) => {
  const cinemaRoom = await CinemaRoom.findByPk(cinemaRoomId, {
    include: [
      {
        model: SeatMap,
        as: "seat_maps",
        include: [
          {
            model: Seat,
            as: "seat",
            include: [
              {
                model: SeatType,
                as: "seatType",
              },
            ],
          },
        ],
      },
    ],
  });

  return cinemaRoom;
};

/**
 * Lấy layout ghế của phòng chiếu
 */
const getCinemaRoomLayout = async (cinemaRoomId) => {
  const cinemaRoom = await CinemaRoom.findByPk(cinemaRoomId, {
    include: [
      {
        model: SeatMap,
        as: "seat_maps",
        include: [
          {
            model: Seat,
            as: "seat",
            include: [
              {
                model: SeatType,
                as: "seatType",
              },
            ],
          },
        ],
      },
    ],
  });

  if (!cinemaRoom) {
    return null;
  }

  // Tổ chức dữ liệu ghế theo layout
  const seats = cinemaRoom.seat_maps.map((seatMap) => ({
    seat_id: seatMap.seat.seat_id,
    seat_code: seatMap.seat.seat_code,
    seat_type: {
      seat_type_id: seatMap.seat.seatType.seat_type_id,
      seat_type_name: seatMap.seat.seatType.seat_type_name,
      price: seatMap.seat.seatType.price,
    },
    status: seatMap.seat.status,
    is_active: seatMap.seat.is_active,
  }));

  return {
    cinema_room_id: cinemaRoom.cinema_room_id,
    cinema_room_name: cinemaRoom.cinema_room_name,
    seats: seats,
  };
};

/**
 * Tạo phòng chiếu mới
 */
const createCinemaRoom = async (cinemaRoomData) => {
  return await sequelize.transaction(async (transaction) => {
    // 1. Tạo cinema room mới
    const newCinemaRoom = await CinemaRoom.create(cinemaRoomData, {
      transaction,
    });

    // 2. Lấy room ID vừa tạo
    const newRoomId = newCinemaRoom.cinema_room_id;

    // 3. Tính toán seat ID range cho room mới
    const SEATS_PER_ROOM = 146;
    const startSeatId = (newRoomId - 1) * SEATS_PER_ROOM + 1;
    const endSeatId = newRoomId * SEATS_PER_ROOM;

    // 4. Lấy seat type mặc định (normal)
    const defaultSeatType = await SeatType.findOne({
      where: { seat_type_name: "normal" },
    });

    if (!defaultSeatType) {
      throw new Error("Default seat type 'normal' not found");
    }

    // 5. Tạo 146 seats cho room mới theo layout chính xác
    const seatsToCreate = [];
    const MAIN_ROWS = 10; // A-J rows
    const MAIN_SEATS_PER_ROW = 14; // 14 seats per row (A1-A14, B1-B14, etc.)
    const VIP_SEATS = 6; // K1-K6

    // Lấy các seat types
    const normalSeatType = await SeatType.findOne({
      where: { seat_type_name: "normal" },
    });
    const vipSeatType = await SeatType.findOne({
      where: { seat_type_name: "VIP" },
    });
    const coupleSeatType = await SeatType.findOne({
      where: { seat_type_name: "couple" },
    });

    if (!normalSeatType) {
      throw new Error("Default seat type 'normal' not found");
    }

    for (let seatId = startSeatId; seatId <= endSeatId; seatId++) {
      const relativeSeatId = seatId - startSeatId + 1;

      let row, column, seatTypeId;

      if (relativeSeatId <= 140) {
        // 140 seats chính (10 rows A-J x 14 seats)
        row = Math.ceil(relativeSeatId / MAIN_SEATS_PER_ROW);
        column = ((relativeSeatId - 1) % MAIN_SEATS_PER_ROW) + 1;

        // Xác định seat type dựa trên vị trí
        if (row >= 4 && row <= 7 && column >= 4 && column <= 11) {
          // VIP seats: D4-D11, E4-E11, F4-F11, G4-G11
          seatTypeId = vipSeatType
            ? vipSeatType.seat_type_id
            : normalSeatType.seat_type_id;
        } else {
          // Normal seats: tất cả ghế còn lại
          seatTypeId = normalSeatType.seat_type_id;
        }
      } else {
        // 6 seats Couple (row K)
        row = 11; // Row K (A=1, B=2, ..., J=10, K=11)
        column = relativeSeatId - 140; // K1, K2, K3, K4, K5, K6
        seatTypeId = coupleSeatType
          ? coupleSeatType.seat_type_id
          : normalSeatType.seat_type_id;
      }

      const seatCode = `${String.fromCharCode(64 + row)}${column}`; // A1, A2, ..., K6

      seatsToCreate.push({
        seat_id: seatId,
        seat_code: seatCode,
        seat_type_id: seatTypeId,
        status: "available",
        is_active: 1,
      });
    }

    // 6. Insert tất cả seats
    await Seat.bulkCreate(seatsToCreate, { transaction });

    console.log(
      `Created ${seatsToCreate.length} seats for room ${newRoomId} (seat IDs: ${startSeatId}-${endSeatId})`
    );

    return newCinemaRoom;
  });
};

/**
 * Cập nhật thông tin phòng chiếu
 */
const updateCinemaRoom = async (cinemaRoomId, updateData) => {
  const cinemaRoom = await CinemaRoom.findByPk(cinemaRoomId);
  if (!cinemaRoom) return null;

  await cinemaRoom.update(updateData);
  return cinemaRoom;
};

/**
 * Xóa phòng chiếu
 */
const deleteCinemaRoom = async (cinemaRoomId) => {
  const cinemaRoom = await CinemaRoom.findByPk(cinemaRoomId);
  if (!cinemaRoom) return false;

  await cinemaRoom.destroy();
  return true;
};

/**
 * Lấy tất cả loại ghế
 */
const getAllSeatTypes = async () => {
  return await SeatType.findAll({
    order: [["seat_type_id", "ASC"]],
  });
};

/**
 * Cập nhật thuộc tính (tên, giá) của loại ghế liên quan đến một ghế cụ thể.
 *
 * LƯU Ý QUAN TRỌNG: Thay đổi này sẽ ảnh hưởng đến TẤT CẢ các ghế thuộc loại ghế đó,
 * không chỉ riêng ghế được chỉ định bởi 'seatId'.
 */
const updateSeatTypePropertiesBySeatId = async (
  seatId,
  updateData // { seat_type_name, price }
) => {
  const seat = await Seat.findByPk(seatId, {
    include: [{ model: SeatType, as: "seatType" }],
  });

  if (!seat || !seat.seatType) {
    return null;
  }

  await seat.seatType.update(updateData);
  return seat.seatType;
};

/**
 * Cập nhật trực tiếp thuộc tính của một loại ghế bằng seat_type_id.
 */
const updateSeatTypeById = async (seatTypeId, updateData) => {
  const seatType = await SeatType.findByPk(seatTypeId);
  if (!seatType) {
    return null;
  }

  await seatType.update(updateData);
  return seatType;
};

/**
 * Lấy seat_maps chi tiết theo roomId (dùng cho API chi tiết phòng chiếu)
 */
const getSeatMapsByRoomId = async (roomId) => {
  const SEATS_PER_ROOM = 146;
  const startSeatId = (roomId - 1) * SEATS_PER_ROOM + 1;
  const endSeatId = roomId * SEATS_PER_ROOM;
  const { Op } = require("sequelize");

  const seats = await Seat.findAll({
    where: {
      seat_id: {
        [Op.between]: [startSeatId, endSeatId],
      },
    },
    include: [
      {
        model: SeatType,
        as: "seatType",
      },
    ],
    order: [["seat_id", "ASC"]],
  });

  return seats.map((seat) => ({
    seat_id: seat.seat_id,
    seat_code: seat.seat_code,
    seat_type: {
      seat_type_id: seat.seatType.seat_type_id,
      seat_type_name: seat.seatType.seat_type_name,
      price: seat.seatType.price,
    },
    status: seat.status,
    is_active: seat.is_active,
  }));
};

module.exports = {
  getAllCinemaRooms,
  getCinemaRoomById,
  getCinemaRoomLayout,
  createCinemaRoom,
  updateCinemaRoom,
  deleteCinemaRoom,
  getAllSeatTypes,
  updateSeatTypePropertiesBySeatId, // Đổi tên để rõ ràng hơn chức năng
  updateSeatTypeById, // Hàm mới để cập nhật SeatType trực tiếp
  getSeatMapsByRoomId, // Thêm hàm lấy seat_maps chi tiết
};
