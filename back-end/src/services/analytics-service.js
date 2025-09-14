const {
  Invoice,
  InvoiceTicket, // Lấy từ InvoiceTicket.js
  InvoiceFoodDrink, // Lấy từ InvoiceFoodDrink.js
  MovieShowtime, // Đổi từ Showtime thành MovieShowtime
  Promotion,
  CinemaRoom,
  Movie,
  // Ticket không tồn tại, bỏ qua import
  Sequelize,
} = require("../models"); // Đảm bảo các model này được export từ models/index.js
const { Op } = require("sequelize");
const { sequelize } = require("../config/database");
const { toVNDateTimeString } = require("../utils/vnDateTime-v02");

/**
 * Hàm trợ giúp để lấy các ngày trong một khoảng thời gian
 */
function getDateRangeArray(from, to) {
  const result = [];
  let current = new Date(from);
  const end = new Date(to);
  while (current <= end) {
    const yyyy = current.getFullYear();
    const mm = String(current.getMonth() + 1).padStart(2, "0");
    const dd = String(current.getDate()).padStart(2, "0");
    result.push(`${yyyy}-${mm}-${dd}`);
    current.setDate(current.getDate() + 1);
  }
  return result;
}

/**
 * Helper to get common date strings used in summary functions
 */
function getCommonDateStrings() {
  const now = new Date(); // Lấy thời gian hiện tại của server Node.js

  // Sử dụng toLocaleString cho mục đích tạo chuỗi ngày tháng được điều chỉnh múi giờ,
  // nhưng không dùng nó để tạo đối tượng Date cho todayVN.
  const nowInVNTimeZoneString = now.toLocaleString("en-US", {
    timeZone: "Asia/Ho_Chi_Minh",
  });
  const tempDateForStrings = new Date(nowInVNTimeZoneString); // Một Date object tạm thời để lấy ngày/tháng/năm theo VN

  const yyyy = tempDateForStrings.getFullYear();
  const mm = String(tempDateForStrings.getMonth() + 1).padStart(2, "0");
  const dd = String(tempDateForStrings.getDate()).padStart(2, "0");
  const todayStr = `${yyyy}-${mm}-${dd}`;

  const dayOfWeek =
    tempDateForStrings.getDay() === 0 ? 7 : tempDateForStrings.getDay();
  const monday = new Date(tempDateForStrings);
  monday.setDate(tempDateForStrings.getDate() - dayOfWeek + 1);
  const mondayStr = `${monday.getFullYear()}-${String(
    monday.getMonth() + 1
  ).padStart(2, "0")}-${String(monday.getDate()).padStart(2, "0")}`;

  const firstDayMonth = `${yyyy}-${mm}-01`;

  // SỬA MỐT CHỐT: todayVN sẽ là new Date() trực tiếp (thời gian hiện tại của server)
  // để đảm bảo nó luôn là một Date object hợp lệ khi truyền vào formatJsDateToSqlServerDateTime
  return { todayStr, mondayStr, firstDayMonth, todayVN: new Date() };
}

/**
 * Hàm trợ giúp mới: Định dạng một đối tượng Date của JS thành chuỗi SQL Server DATETIME/DATETIME2.
 * Điều này đảm bảo định dạng nhất quán và tránh lỗi chuyển đổi ngầm định.
 */
function formatJsDateToSqlServerDateTime(jsDate) {
  // Luôn kiểm tra tính hợp lệ của Date object trước khi sử dụng
  if (!(jsDate instanceof Date) || isNaN(jsDate.getTime())) {
    console.error(
      "Invalid Date object passed to formatJsDateToSqlServerDateTime:",
      jsDate
    );
    throw new Error("Invalid Date object provided for formatting.");
  }

  const year = jsDate.getFullYear();
  const month = String(jsDate.getMonth() + 1).padStart(2, "0");
  const day = String(jsDate.getDate()).padStart(2, "0");
  const hours = String(jsDate.getHours()).padStart(2, "0");
  const minutes = String(jsDate.getMinutes()).padStart(2, "0");
  const seconds = String(jsDate.getSeconds()).padStart(2, "0");

  // SỬA LỖI: Bỏ phần mili giây để tránh các vấn đề tương thích với SQL Server DATETIME.
  // Định dạng: YYYY-MM-DD HH:MM:SS
  return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
}

// ==========================================
// Các hàm hiện có (đã kiểm tra và giữ nguyên)
// ==========================================

async function getRevenueSummary() {
  const { todayStr, mondayStr, firstDayMonth } = getCommonDateStrings();

  // Helper function for revenue sum (Invoice total_amount)
  async function sumInvoiceRevenue(from, to) {
    const fromDateTime = toVNDateTimeString(from, "00:00");
    const toDateTime = toVNDateTimeString(to, "23:59");
    const sql = `SELECT SUM(TOTAL_AMOUNT) AS revenue FROM INVOICE WHERE CREATED_AT >= :fromDate AND CREATED_AT <= :toDate`;
    const [result] = await sequelize.query(sql, {
      replacements: { fromDate: fromDateTime, toDate: toDateTime },
      type: Sequelize.QueryTypes.SELECT,
    });
    return Number(result.revenue) || 0;
  }

  const todayRevenue = await sumInvoiceRevenue(todayStr, todayStr);
  const weekRevenue = await sumInvoiceRevenue(mondayStr, todayStr);
  const monthRevenue = await sumInvoiceRevenue(firstDayMonth, todayStr);

  return {
    today: { revenue: todayRevenue, currency: "USD" },
    this_week: { revenue: weekRevenue, currency: "USD" },
    this_month: { revenue: monthRevenue, currency: "USD" },
  };
}

async function getRevenueByRange(from, to) {
  let replacements = {};
  let whereClause = "";
  let fromDateAdjusted = from ? toVNDateTimeString(from, "00:00") : null;
  let toDateAdjusted = to ? toVNDateTimeString(to, "23:59") : null;

  if (fromDateAdjusted && toDateAdjusted) {
    whereClause = "WHERE CREATED_AT >= :fromDate AND CREATED_AT <= :toDate";
    replacements = { fromDate: fromDateAdjusted, toDate: toDateAdjusted };
  } else if (fromDateAdjusted) {
    whereClause = "WHERE CREATED_AT >= :fromDate";
    replacements = { fromDate: fromDateAdjusted };
  } else if (toDateAdjusted) {
    whereClause = "WHERE CREATED_AT <= :toDate";
    replacements = { toDate: toDateAdjusted };
  }

  const sql = `
    SELECT
      CAST(CREATED_AT AS DATE) AS date,
      SUM(TOTAL_AMOUNT) AS revenue
    FROM INVOICE
    ${whereClause}
    GROUP BY CAST(CREATED_AT AS DATE)
    ORDER BY CAST(CREATED_AT AS DATE) ASC
  `;
  const results = await sequelize.query(sql, {
    replacements,
    type: Sequelize.QueryTypes.SELECT,
  });

  const revenueMap = {};
  results.forEach((item) => {
    revenueMap[item.date] = Number(item.revenue) || 0;
  });

  let actualFromDate = from;
  let actualToDate = to;

  if (!actualFromDate || !actualToDate) {
    const minMaxSql = `SELECT MIN(CAST(CREATED_AT AS DATE)) as minDate, MAX(CAST(CREATED_AT AS DATE)) as maxDate FROM INVOICE`;
    const [minMax] = await sequelize.query(minMaxSql, {
      type: Sequelize.QueryTypes.SELECT,
    });
    if (!actualFromDate && minMax && minMax.minDate)
      actualFromDate = minMax.minDate;
    if (!actualToDate && minMax && minMax.maxDate)
      actualToDate = minMax.maxDate;

    // Fallback if no data or dates are null
    if (!actualFromDate)
      actualFromDate = new Date().toISOString().split("T")[0];
    if (!actualToDate) actualToDate = new Date().toISOString().split("T")[0];
  }

  const allDates = getDateRangeArray(actualFromDate, actualToDate);

  return allDates.map((date) => ({
    date,
    revenue: revenueMap[date] || 0,
    currency: "USD",
  }));
}

// ==========================================
// 2. Ticket Analytics (Updated to use INVOICE_TICKET table for counting)
// ==========================================

async function getTicketsSummary() {
  const { todayStr, mondayStr, firstDayMonth } = getCommonDateStrings();

  // Helper function for ticket count from INVOICE table
  // Đếm các hóa đơn có STATUS là 'paid'
  async function countTicketsFromInvoice(from, to) {
    const fromDateTime = toVNDateTimeString(from, "00:00");
    const toDateTime = toVNDateTimeString(to, "23:59");
    const sql = `
      SELECT COUNT(*) AS total_tickets
      FROM INVOICE
      WHERE CREATED_AT >= :fromDate 
        AND CREATED_AT <= :toDate
        AND STATUS = 'paid' -- Chỉ xét điều kiện STATUS = 'paid'
    `;
    const [result] = await sequelize.query(sql, {
      replacements: { fromDate: fromDateTime, toDate: toDateTime },
      type: Sequelize.QueryTypes.SELECT,
    });
    return Number(result.total_tickets) || 0;
  }

  const todayCount = await countTicketsFromInvoice(todayStr, todayStr);
  const weekCount = await countTicketsFromInvoice(mondayStr, todayStr);
  const monthCount = await countTicketsFromInvoice(firstDayMonth, todayStr);

  return {
    today: { count: todayCount },
    this_week: { count: weekCount },
    this_month: { count: monthCount },
  };
}

async function getTicketsByRange(from, to) {
  let replacements = {};
  let whereClause = "";
  let fromDateAdjusted = from ? toVNDateTimeString(from, "00:00") : null;
  let toDateAdjusted = to ? toVNDateTimeString(to, "23:59") : null;

  if (fromDateAdjusted && toDateAdjusted) {
    whereClause = "WHERE CREATED_AT >= :fromDate AND CREATED_AT <= :toDate";
    replacements = { fromDate: fromDateAdjusted, toDate: toDateAdjusted };
  } else if (fromDateAdjusted) {
    whereClause = "WHERE CREATED_AT >= :fromDate";
    replacements = { fromDate: fromDateAdjusted };
  } else if (toDateAdjusted) {
    whereClause = "WHERE CREATED_AT <= :toDate";
    replacements = { toDate: toDateAdjusted };
  }

  const sql = `
    SELECT
      CAST(CREATED_AT AS DATE) AS date,
      COUNT(INVOICE_ID) AS count -- Đếm số hóa đơn đã thanh toán
    FROM INVOICE
    ${whereClause}
    AND STATUS = 'paid' -- Chỉ xét điều kiện STATUS = 'paid'
    GROUP BY CAST(CREATED_AT AS DATE)
    ORDER BY CAST(CREATED_AT AS DATE) ASC
  `;
  const results = await sequelize.query(sql, {
    replacements,
    type: Sequelize.QueryTypes.SELECT,
  });

  const countMap = {};
  results.forEach((item) => {
    countMap[item.date] = Number(item.count) || 0;
  });

  let actualFromDate = from;
  let actualToDate = to;
  if (!actualFromDate || !actualToDate) {
    // Get min/max from actual INVOICE data with paid status if no range provided
    const minMaxSql = `
      SELECT MIN(CAST(CREATED_AT AS DATE)) as minDate, MAX(CAST(CREATED_AT AS DATE)) as maxDate
      FROM INVOICE
      WHERE STATUS = 'paid'
    `;
    const [minMax] = await sequelize.query(minMaxSql, {
      type: Sequelize.QueryTypes.SELECT,
    });
    if (!actualFromDate && minMax && minMax.minDate)
      actualFromDate = minMax.minDate;
    if (!actualToDate && minMax && minMax.maxDate)
      actualToDate = minMax.maxDate;

    // Fallback if no data or dates are null
    if (!actualFromDate)
      actualFromDate = new Date().toISOString().split("T")[0];
    if (!actualToDate) actualToDate = new Date().toISOString().split("T")[0];
  }

  const allDates = getDateRangeArray(actualFromDate, actualToDate);

  return allDates.map((date) => ({
    date,
    count: countMap[date] || 0,
  }));
}

// ==========================================
// 3. Showtime Analytics (Using MOVIE_SHOWTIME table)
// ==========================================

async function getShowtimesSummary() {
  const { todayStr, mondayStr, firstDayMonth } = getCommonDateStrings();

  // Helper for showtime count (using MOVIE_SHOWTIME.START_TIME as the relevant field)
  async function countShowtimes(from, to) {
    const fromDateTime = toVNDateTimeString(from, "00:00");
    const toDateTime = toVNDateTimeString(to, "23:59");
    const sql = `SELECT COUNT(*) AS count FROM MOVIE_SHOWTIME WHERE START_TIME >= :fromDate AND START_TIME <= :toDate`;
    const [result] = await sequelize.query(sql, {
      replacements: { fromDate: fromDateTime, toDate: toDateTime },
      type: Sequelize.QueryTypes.SELECT,
    });
    return Number(result.count) || 0;
  }

  const todayCount = await countShowtimes(todayStr, todayStr);
  const weekCount = await countShowtimes(mondayStr, todayStr);
  const monthCount = await countShowtimes(firstDayMonth, todayStr);

  return {
    today: { count: todayCount },
    this_week: { count: weekCount },
    this_month: { count: monthCount },
  };
}

async function getShowtimesByRange(from, to) {
  let replacements = {};
  let whereClause = "";
  let fromDateAdjusted = from ? toVNDateTimeString(from, "00:00") : null;
  let toDateAdjusted = to ? toVNDateTimeString(to, "23:59") : null;

  if (fromDateAdjusted && toDateAdjusted) {
    whereClause = "WHERE START_TIME >= :fromDate AND START_TIME <= :toDate";
    replacements = { fromDate: fromDateAdjusted, toDate: toDateAdjusted };
  } else if (fromDateAdjusted) {
    whereClause = "WHERE START_TIME >= :fromDate";
    replacements = { fromDate: fromDateAdjusted };
  } else if (toDateAdjusted) {
    whereClause = "WHERE START_TIME <= :toDate";
    replacements = { toDate: toDateAdjusted };
  }

  const sql = `
    SELECT
      CAST(START_TIME AS DATE) AS date,
      COUNT(*) AS count
    FROM MOVIE_SHOWTIME
    ${whereClause}
    GROUP BY CAST(START_TIME AS DATE)
    ORDER BY CAST(START_TIME AS DATE) ASC
  `;
  const results = await sequelize.query(sql, {
    replacements,
    type: Sequelize.QueryTypes.SELECT,
  });

  const countMap = {};
  results.forEach((item) => {
    countMap[item.date] = Number(item.count) || 0;
  });

  let actualFromDate = from;
  let actualToDate = to;
  if (!actualFromDate || !actualToDate) {
    const minMaxSql = `SELECT MIN(CAST(START_TIME AS DATE)) as minDate, MAX(CAST(START_TIME AS DATE)) as maxDate FROM MOVIE_SHOWTIME`;
    const [minMax] = await sequelize.query(minMaxSql, {
      type: Sequelize.QueryTypes.SELECT,
    });
    if (!actualFromDate && minMax && minMax.minDate)
      actualFromDate = minMax.minDate;
    if (!actualToDate && minMax && minMax.maxDate)
      actualToDate = minMax.maxDate;

    // Fallback if no data or dates are null
    if (!actualFromDate)
      actualFromDate = new Date().toISOString().split("T")[0];
    if (!actualToDate) actualToDate = new Date().toISOString().split("T")[0];
  }

  const allDates = getDateRangeArray(actualFromDate, actualToDate);

  return allDates.map((date) => ({
    date,
    count: countMap[date] || 0,
  }));
}

async function getShowtimesSummaryByRoom() {
  const { todayStr, mondayStr, firstDayMonth } = getCommonDateStrings();

  // 1. Lấy tất cả các phòng chiếu để đảm bảo tất cả đều được hiển thị
  const allRooms = await CinemaRoom.findAll({
    attributes: ["cinema_room_id", "cinema_room_name"],
    order: [["cinema_room_id", "ASC"]],
  });

  // Helper để đếm suất chiếu theo phòng cho một khoảng thời gian cụ thể
  async function countShowtimesGroupedByRoom(from, to) {
    const fromDateTime = toVNDateTimeString(from, "00:00");
    const toDateTime = toVNDateTimeString(to, "23:59");
    const sql = `
      SELECT CINEMA_ROOM_ID AS cinema_room_id, COUNT(*) AS count
      FROM MOVIE_SHOWTIME
      WHERE START_TIME >= :fromDate AND START_TIME <= :toDate
      GROUP BY CINEMA_ROOM_ID;
    `;
    const results = await sequelize.query(sql, {
      replacements: { fromDate: fromDateTime, toDate: toDateTime },
      type: Sequelize.QueryTypes.SELECT,
    });
    // Chuyển kết quả thành một Map để dễ dàng tìm kiếm theo ID phòng
    return results.reduce((acc, row) => {
      acc[row.cinema_room_id] = Number(row.count) || 0;
      return acc;
    }, {});
  }

  // Lấy dữ liệu cho từng khoảng thời gian
  const todayCounts = await countShowtimesGroupedByRoom(todayStr, todayStr);
  const weekCounts = await countShowtimesGroupedByRoom(mondayStr, todayStr);
  const monthCounts = await await countShowtimesGroupedByRoom(
    firstDayMonth,
    todayStr
  );

  // Xây dựng kết quả cuối cùng, đảm bảo bao gồm tất cả các phòng
  return allRooms.map((room) => ({
    cinema_room_id: room.cinema_room_id,
    cinema_room_name: room.cinema_room_name,
    today: { count: todayCounts[room.cinema_room_id] || 0 },
    this_week: { count: weekCounts[room.cinema_room_id] || 0 },
    this_month: { count: monthCounts[room.cinema_room_id] || 0 },
  }));
}

// ==========================================
// 7. Promotion Analytics (Using Sequelize Model for simplicity, with correct column names)
// ==========================================

async function getPromotionsSummary() {
  const { todayVN } = getCommonDateStrings();

  // Đây là chuỗi ngày giờ được định dạng chuẩn ISO (không có mili giây)
  // mà chúng ta sẽ ép kiểu trong SQL Server.
  const nowForDb = formatJsDateToSqlServerDateTime(todayVN);

  console.log(
    "Current time for promotions comparison (formatted for DB):",
    nowForDb
  );
  console.log("Is nowForDb a string?", typeof nowForDb === "string");
  console.log(
    "Is nowForDb non-empty?",
    nowForDb !== null && nowForDb !== undefined && nowForDb !== ""
  );

  const total = await Promotion.count();

  // Sử dụng Sequelize.literal để truyền biểu thức SQL thô,
  // ép kiểu chuỗi nowForDb thành DATETIME hoặc DATETIME2 bằng CONVERT(DATETIME, :nowForDb, 120)
  // Style 120 là yyyy-mm-dd hh:mi:ss(24h).
  const active = await Promotion.count({
    where: {
      START_TIME: {
        [Op.lte]: Sequelize.literal(`CONVERT(DATETIME, '${nowForDb}', 120)`),
      },
      END_TIME: {
        [Op.gte]: Sequelize.literal(`CONVERT(DATETIME, '${nowForDb}', 120)`),
      },
    },
  });
  const expired = await Promotion.count({
    where: {
      END_TIME: {
        [Op.lt]: Sequelize.literal(`CONVERT(DATETIME, '${nowForDb}', 120)`),
      },
    },
  });

  return { total, active, expired };
}

// ==========================================
// 8. Product Analytics (SỬA LẠI LOGIC TÍNH TỔNG SẢN PHẨM BÁN VÀ DOANH THU)
// ==========================================

async function getProductSummary() {
  const sql = `
    SELECT
      SUM(IFD.QUANTITY) AS total_sold,
      SUM(IFD.QUANTITY * FD.PRICE) AS total_revenue
    FROM
      INVOICE_FOODDRINK AS IFD -- Lấy dữ liệu từ bảng chi tiết hóa đơn Food/Drink
    JOIN
      FOOD_DRINK AS FD ON IFD.FOOD_DRINK_ID = FD.FOOD_DRINK_ID -- JOIN với bảng Food_Drink để lấy giá
    -- LOẠI BỎ: JOIN INVOICE AS I ON IFD.INVOICE_ID = I.INVOICE_ID
    -- LOẠI BỎ: WHERE I.STATUS = 'paid'
  `; // Dữ liệu trong INVOICE_FOOD_DRINK được coi là đã thanh toán
  const [result] = await sequelize.query(sql, {
    type: Sequelize.QueryTypes.SELECT,
  });

  return {
    total_sold: Number(result.total_sold) || 0,
    total_revenue: Number(result.total_revenue) || 0,
    currency: "USD",
  };
}

async function getProductSummaryByItem() {
  // Đổi tên hàm để phản ánh đúng chức năng: theo món
  const sql = `
    SELECT
      FD.TYPE AS type,
      SUM(IFD.QUANTITY) AS total_sold,
      SUM(IFD.QUANTITY * FD.PRICE) AS total_revenue
    FROM
      INVOICE_FOODDRINK AS IFD
    JOIN
      FOOD_DRINK AS FD ON IFD.FOOD_DRINK_ID = FD.FOOD_DRINK_ID
    WHERE
      FD.TYPE IS NOT NULL AND FD.TYPE != ''
    GROUP BY
      FD.TYPE
    ORDER BY
      total_revenue DESC;
  `;
  const results = await sequelize.query(sql, {
    type: Sequelize.QueryTypes.SELECT,
  });

  return {
    data: results.map((item) => ({
      type: item.type,
      total_sold: Number(item.total_sold) || 0,
      total_revenue: Number(item.total_revenue) || 0,
      currency: "USD",
    })),
  };
}

// ==========================================
// 9. Top Movies Analytics (SỬA: Sử dụng LEFT JOIN để hiển thị tất cả phim, loại bỏ tickets_sold)
// ==========================================

async function getTopMovies(limit = 5) {
  const sql = `
    SELECT TOP (:limit)
      M.MOVIE_ID AS movie_id,
      M.MOVIE_NAME_ENGLISH AS movie_name_english,
      -- Tính tổng doanh thu từ các hóa đơn 'paid' liên quan đến phim
      SUM(I.TOTAL_AMOUNT) AS revenue -- SỬA: Bỏ COALESCE vì HAVING sẽ lọc
    FROM
      MOVIE AS M
    JOIN -- SỬA MỐT CHỐT: Thay đổi từ LEFT JOIN thành INNER JOIN (hoặc chỉ JOIN)
      INVOICE AS I ON M.MOVIE_ID = I.MOVIE_ID
    WHERE -- THÊM: Chỉ lấy các hóa đơn đã thanh toán
      I.STATUS = 'paid'
    GROUP BY
      M.MOVIE_ID, M.MOVIE_NAME_ENGLISH
    HAVING -- THÊM: Chỉ lấy các phim có tổng doanh thu > 0 sau khi nhóm
      SUM(I.TOTAL_AMOUNT) > 0
    ORDER BY
      revenue DESC; 
  `;
  const results = await sequelize.query(sql, {
    replacements: { limit: parseInt(limit, 10) },
    type: Sequelize.QueryTypes.SELECT,
  });

  return {
    data: results.map((item) => ({
      movie_id: item.movie_id,
      movie_name_english: item.movie_name_english,
      revenue: Number(item.revenue) || 0, // item.revenue sẽ không bao giờ là NULL ở đây do HAVING
    })),
  };
}

module.exports = {
  getRevenueSummary,
  getRevenueByRange,
  getTicketsSummary,
  getTicketsByRange,
  getShowtimesSummary,
  getShowtimesByRange,
  getShowtimesSummaryByRoom,
  getPromotionsSummary,
  getProductSummary,
  getProductSummaryByItem,
  getTopMovies,
};
