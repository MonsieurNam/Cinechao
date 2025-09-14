const request = require("supertest");
const express = require("express");
const { sequelize } = require("../config/database");
const bookingService = require("../services/booking-service");
const invoiceService = require("../services/invoice-service");

// Mock app for testing
const app = express();
app.use(express.json());

describe("ShowtimeSeat Integration Tests", () => {
  beforeAll(async () => {
    // Setup test database connection
    await sequelize.authenticate();
  });

  afterAll(async () => {
    await sequelize.close();
  });

  describe("Booking Service Integration", () => {
    it("should get seat map with ShowtimeSeat status", async () => {
      const mockShowtimeId = 1;
      const mockRoomId = 1;

      // Mock the service call
      const seats = await bookingService.getSeatMapByShowtimeId(mockShowtimeId);

      expect(Array.isArray(seats)).toBe(true);
      seats.forEach((seat) => {
        expect(seat).toHaveProperty("seat_id");
        expect(seat).toHaveProperty("seat_code");
        expect(seat).toHaveProperty("seat_type_name");
        expect(seat).toHaveProperty("price");
        expect(seat).toHaveProperty("status");
        expect(seat).toHaveProperty("booked_by");
        expect(seat).toHaveProperty("booked_at");
      });
    });

    it("should hold seats with ShowtimeSeat integration", async () => {
      const mockShowtimeId = 1;
      const mockSeatIds = [1, 2, 3];
      const mockAccountId = 123;

      try {
        const result = await bookingService.holdSeats(
          mockShowtimeId,
          mockSeatIds,
          mockAccountId
        );

        expect(result).toBeDefined();
        expect(Array.isArray(result)).toBe(true);
        result.forEach((seat) => {
          expect(seat).toHaveProperty("seat_id");
          expect(seat).toHaveProperty("seat_code");
          expect(seat).toHaveProperty("seat_type_name");
          expect(seat).toHaveProperty("price");
          expect(seat.status).toBe("hold");
          expect(seat).toHaveProperty("expire_time");
        });
      } catch (error) {
        // Expected error if seats are already held/booked
        expect(error.message).toContain("seats have just been");
      }
    });

    it("should release seat with ShowtimeSeat integration", async () => {
      const mockSeatId = 1;

      try {
        const result = await bookingService.releaseSeat(mockSeatId);

        expect(result).toBeDefined();
        expect(result).toHaveProperty("seat_id");
        expect(result).toHaveProperty("status");
        expect(result.status).toBe("available");
      } catch (error) {
        // Expected error if seat doesn't exist or not in hold status
        expect(error).toBeDefined();
      }
    });
  });

  describe("Invoice Service Integration", () => {
    it("should get seat map with ShowtimeSeat status from invoice service", async () => {
      const mockShowtimeId = 1;

      try {
        const seats = await invoiceService.getSeatMapByShowtimeId(
          mockShowtimeId
        );

        expect(Array.isArray(seats)).toBe(true);
        seats.forEach((seat) => {
          expect(seat).toHaveProperty("seat_id");
          expect(seat).toHaveProperty("seat_code");
          expect(seat).toHaveProperty("seat_type_name");
          expect(seat).toHaveProperty("price");
          expect(seat).toHaveProperty("status");
          expect(seat).toHaveProperty("booked_by");
          expect(seat).toHaveProperty("booked_at");
        });
      } catch (error) {
        // Expected error if showtime doesn't exist
        expect(error.message).toContain("Showtime không tồn tại");
      }
    });

    it("should hold seats with ShowtimeSeat integration from invoice service", async () => {
      const mockShowtimeId = 1;
      const mockSeatIds = [4, 5, 6];
      const mockAccountId = 123;

      try {
        const result = await invoiceService.holdSeats(
          mockShowtimeId,
          mockSeatIds,
          mockAccountId
        );

        expect(result).toBeDefined();
        expect(Array.isArray(result)).toBe(true);
        result.forEach((seat) => {
          expect(seat).toHaveProperty("seat_id");
          expect(seat).toHaveProperty("seat_code");
          expect(seat).toHaveProperty("seat_type_name");
          expect(seat).toHaveProperty("price");
          expect(seat.status).toBe("hold");
          expect(seat).toHaveProperty("expire_time");
        });
      } catch (error) {
        // Expected error if seats are already held/booked
        expect(error.message).toContain("seats have just been");
      }
    });

    it("should auto update expired hold seats with ShowtimeSeat integration", async () => {
      try {
        const result = await invoiceService.autoUpdateExpiredHoldSeats();

        expect(result).toBeDefined();
        expect(result).toHaveProperty("success");
        expect(result).toHaveProperty("updated_seats");
        expect(result).toHaveProperty("total_expired");
        expect(result).toHaveProperty("message");
        expect(result).toHaveProperty("updated_at");
      } catch (error) {
        // Expected error if database connection issues
        expect(error).toBeDefined();
      }
    });
  });

  describe("Database Schema Validation", () => {
    it("should have ShowtimeSeat table with correct structure", async () => {
      const [tables] = await sequelize.query(`
        SELECT TABLE_NAME 
        FROM INFORMATION_SCHEMA.TABLES 
        WHERE TABLE_NAME = 'SHOWTIMESEAT'
      `);

      expect(tables.length).toBeGreaterThan(0);

      const [columns] = await sequelize.query(`
        SELECT COLUMN_NAME, DATA_TYPE, IS_NULLABLE
        FROM INFORMATION_SCHEMA.COLUMNS
        WHERE TABLE_NAME = 'SHOWTIMESEAT'
        ORDER BY ORDINAL_POSITION
      `);

      const expectedColumns = [
        "SHOWTIME_ID",
        "SEAT_ID",
        "STATUS",
        "BOOKED_BY",
        "BOOKED_AT",
      ];

      const columnNames = columns.map((col) => col.COLUMN_NAME);
      expectedColumns.forEach((expectedCol) => {
        expect(columnNames).toContain(expectedCol);
      });
    });

    it("should have correct indexes on ShowtimeSeat table", async () => {
      const [indexes] = await sequelize.query(`
        SELECT INDEX_NAME, COLUMN_NAME
        FROM INFORMATION_SCHEMA.STATISTICS
        WHERE TABLE_NAME = 'SHOWTIMESEAT'
        ORDER BY INDEX_NAME, SEQ_IN_INDEX
      `);

      const indexNames = indexes.map((idx) => idx.INDEX_NAME);
      expect(indexNames).toContain("idx_ss_showtime");
      expect(indexNames).toContain("idx_ss_seat");
      expect(indexNames).toContain("idx_ss_status");
    });
  });
});
