const { sequelize } = require("../config/database");
const db = require("../models");

describe("ShowtimeSeat Model", () => {
  beforeAll(async () => {
    // Sync database
    await sequelize.sync({ force: false });
  });

  afterAll(async () => {
    await sequelize.close();
  });

  describe("Model Definition", () => {
    it("should have correct table name", () => {
      expect(db.ShowtimeSeat.tableName).toBe("SHOWTIMESEAT");
    });

    it("should have correct primary keys", () => {
      const primaryKeys = Object.keys(db.ShowtimeSeat.rawAttributes)
        .filter((key) => db.ShowtimeSeat.rawAttributes[key].primaryKey)
        .sort();
      expect(primaryKeys).toEqual(["seat_id", "showtime_id"]);
    });

    it("should have correct fields", () => {
      const fields = Object.keys(db.ShowtimeSeat.rawAttributes).sort();
      expect(fields).toEqual([
        "booked_at",
        "booked_by",
        "seat_id",
        "showtime_id",
        "status",
      ]);
    });
  });

  describe("Associations", () => {
    it("should belong to MovieShowtime", () => {
      expect(db.ShowtimeSeat.associations.showtime).toBeDefined();
      expect(db.ShowtimeSeat.associations.showtime.target).toBe(
        db.MovieShowtime
      );
    });

    it("should belong to Seat", () => {
      expect(db.ShowtimeSeat.associations.seat).toBeDefined();
      expect(db.ShowtimeSeat.associations.seat.target).toBe(db.Seat);
    });

    it("should belong to Account", () => {
      expect(db.ShowtimeSeat.associations.bookedByUser).toBeDefined();
      expect(db.ShowtimeSeat.associations.bookedByUser.target).toBe(db.Account);
    });
  });

  describe("Validations", () => {
    it("should validate status values", async () => {
      const invalidStatus = "invalid_status";
      const showtimeSeat = db.ShowtimeSeat.build({
        showtime_id: 1,
        seat_id: 1,
        status: invalidStatus,
      });

      try {
        await showtimeSeat.validate();
        fail("Should have thrown validation error");
      } catch (error) {
        expect(error.message).toContain("status");
      }
    });

    it("should accept valid status values", async () => {
      const validStatuses = ["available", "booked", "holded"];

      for (const status of validStatuses) {
        const showtimeSeat = db.ShowtimeSeat.build({
          showtime_id: 1,
          seat_id: 1,
          status: status,
        });

        await expect(showtimeSeat.validate()).resolves.not.toThrow();
      }
    });
  });

  describe("Default Values", () => {
    it("should have default status as 'available'", () => {
      const showtimeSeat = db.ShowtimeSeat.build({
        showtime_id: 1,
        seat_id: 1,
      });

      expect(showtimeSeat.status).toBe("available");
    });
  });
});
