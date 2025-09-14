const invoiceService = require("../services/invoice-service");

/**
 * Tự động cập nhật invoice pending quá 15 phút và ghế hold hết hạn
 * Chạy mỗi 5 phút
 */
const runAutoUpdate = async () => {
  try {
    console.log("🔄 Starting auto update process...");

    // 1. Cập nhật invoice pending quá 15 phút
    const invoiceResult =
      await invoiceService.autoUpdateExpiredPendingInvoices();
    console.log("📋 Invoice update result:", invoiceResult);

    // 2. Cập nhật ghế hold hết hạn
    const seatResult = await invoiceService.autoUpdateExpiredHoldSeats();
    console.log("🪑 Seat update result:", seatResult);

    console.log("✅ Auto update process completed successfully");
  } catch (error) {
    console.error("❌ Error in auto update process:", error);
  }
};

/**
 * Khởi động scheduler
 */
const startScheduler = () => {
  console.log("🚀 Starting auto update scheduler...");

  // Chạy ngay lập tức
  runAutoUpdate();

  // Chạy mỗi 5 phút (300,000 ms)
  setInterval(runAutoUpdate, 5 * 60 * 1000);

  console.log("⏰ Auto update scheduler started - running every 5 minutes");
};

module.exports = {
  runAutoUpdate,
  startScheduler,
};
