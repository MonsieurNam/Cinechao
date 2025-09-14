// scripts/sync-db.js
const db = require("../src/models");

async function syncInOrder() {
  try {
    // 1. Bảng cha (không phụ thuộc FK)
    await db.Role.sync({ alter: true });
    await db.SeatType.sync({ alter: true });
    await db.Genres.sync({ alter: true });
    await db.ProductionCompany.sync({ alter: true });
    await db.MovieVersion.sync({ alter: true });
    await db.FoodDrink.sync({ alter: true });
    await db.Promotion.sync({ alter: true });
    await db.CinemaRoom.sync({ alter: true });

    // 2. Bảng phụ thuộc 1 FK
    await db.Account.sync({ alter: true });
    await db.Seat.sync({ alter: true });

    // 3. Bảng phụ thuộc nhiều FK
    await db.Movie.sync({ alter: true });
    await db.MovieShowtime.sync({ alter: true });

    // 4. Bảng liên kết/phụ thuộc nhiều bảng
    await db.Invoice.sync({ alter: true });
    await db.SeatHold.sync({ alter: true });
    await db.InvoiceTicket.sync({ alter: true });
    await db.ScoreLog.sync({ alter: true });

    console.log("✅ Database synced in order!");
    process.exit();
  } catch (err) {
    console.error("❌ Sync failed:", err);
    process.exit(1);
  }
}

syncInOrder();
