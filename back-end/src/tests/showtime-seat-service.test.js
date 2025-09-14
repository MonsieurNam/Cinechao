const { sequelize } = require("../config/database");
const showtimeSeatService = require("../services/showtime-seat-service");
const { MovieShowtime, Account, Seat } = require("../models");

describe("ShowtimeSeat Service", () => {
  beforeAll(async () => {
    // Sync database
    await sequelize.sync({ force: false });
  });

  afterAll(async () => {
    await sequelize.close();
  });

  describe("getSeatsByShowtime", () => {
    it("should return seats for a valid showtime", async () => {
      // Mock data - assuming showtime ID 1 exists
      const showtimeId = 1;
      const roomId = 1;

      const seats = await showtimeSeatService.getSeatsByShowtime(
        showtimeId,
        roomId
      );

      expect(Array.isArray(seats)).toBe(true);
      if (seats.length > 0) {
        expect(seats[0]).toHaveProperty("seat_id");
        expect(seats[0]).toHaveProperty("seat_code");
        expect(seats[0]).toHaveProperty("status");
      }
    });

    it("should throw error for invalid showtime", async () => {
      const invalidShowtimeId = 99999;
      const roomId = 1;

      await expect(
        showtimeSeatService.getSeatsByShowtime(invalidShowtimeId, roomId)
      ).rejects.toThrow("Showtime không tồn tại");
    });
  });

  describe("bookSeats", () => {
    it("should book seats successfully", async () => {
      // Mock data - assuming these exist
      const showtimeId = 1;
      const seatIds = [1, 2, 3];
      const userId = 1;

      const result = await showtimeSeatService.bookSeats(
        showtimeId,
        seatIds,
        userId
      );

      expect(result.success).toBe(true);
      expect(result.bookedSeats).toEqual(seatIds);
    });

    it("should throw error for invalid showtime", async () => {
      const invalidShowtimeId = 99999;
      const seatIds = [1, 2, 3];
      const userId = 1;

      await expect(
        showtimeSeatService.bookSeats(invalidShowtimeId, seatIds, userId)
      ).rejects.toThrow("Showtime không tồn tại");
    });

    it("should throw error for invalid user", async () => {
      const showtimeId = 1;
      const seatIds = [1, 2, 3];
      const invalidUserId = 99999;

      await expect(
        showtimeSeatService.bookSeats(showtimeId, seatIds, invalidUserId)
      ).rejects.toThrow("User không tồn tại");
    });
  });

  describe("cancelSeats", () => {
    it("should cancel seats successfully", async () => {
      // Mock data - assuming these exist
      const showtimeId = 1;
      const seatIds = [1, 2, 3];
      const userId = 1;

      const result = await showtimeSeatService.cancelSeats(
        showtimeId,
        seatIds,
        userId
      );

      expect(result.success).toBe(true);
      expect(Array.isArray(result.cancelledSeats)).toBe(true);
    });

    it("should throw error for invalid showtime", async () => {
      const invalidShowtimeId = 99999;
      const seatIds = [1, 2, 3];
      const userId = 1;

      await expect(
        showtimeSeatService.cancelSeats(invalidShowtimeId, seatIds, userId)
      ).rejects.toThrow("Showtime không tồn tại");
    });
  });

  describe("holdSeats", () => {
    it("should hold seats successfully", async () => {
      // Mock data - assuming these exist
      const showtimeId = 1;
      const seatIds = [4, 5, 6];
      const userId = 1;

      const result = await showtimeSeatService.holdSeats(
        showtimeId,
        seatIds,
        userId
      );

      expect(result.success).toBe(true);
      expect(result.heldSeats).toEqual(seatIds);
    });

    it("should throw error for invalid showtime", async () => {
      const invalidShowtimeId = 99999;
      const seatIds = [1, 2, 3];
      const userId = 1;

      await expect(
        showtimeSeatService.holdSeats(invalidShowtimeId, seatIds, userId)
      ).rejects.toThrow("Showtime không tồn tại");
    });
  });

  describe("getSeatDetails", () => {
    it("should return seat details", async () => {
      const showtimeId = 1;
      const seatId = 1;

      const seatDetails = await showtimeSeatService.getSeatDetails(
        showtimeId,
        seatId
      );

      expect(seatDetails).toHaveProperty("seat_id");
      expect(seatDetails).toHaveProperty("status");
      expect(seatDetails.seat_id).toBe(seatId);
    });
  });

  describe("getSeatStatistics", () => {
    it("should return seat statistics", async () => {
      const showtimeId = 1;

      const stats = await showtimeSeatService.getSeatStatistics(showtimeId);

      expect(stats).toHaveProperty("total_seats");
      expect(stats).toHaveProperty("available_seats");
      expect(stats).toHaveProperty("booked_seats");
      expect(stats).toHaveProperty("held_seats");
      expect(stats).toHaveProperty("occupancy_rate");
      expect(stats.total_seats).toBe(146);
    });
  });
});
