const moment = require("moment-timezone");
const VIETNAM_TIMEZONE = "Asia/Ho_Chi_Minh";

/**
 * Ghép ngày và giờ (string) thành local time (giờ Việt Nam) chuẩn để insert vào SQL Server.
 * Đây là logic đang hoạt động chính xác trong addMovieShowtimes.
 * @param {string} date - 'YYYY-MM-DD'
 * @param {string} time - 'HH:mm'
 * @returns {string} 'YYYY-MM-DD HH:mm:ss' (giờ Việt Nam)
 */
function toVNDateTimeString(date, time) {
  return moment
    .tz(`${date} ${time}`, "YYYY-MM-DD HH:mm", VIETNAM_TIMEZONE)
    .format("YYYY-MM-DD HH:mm:ss");
}

/**
 * [ĐÃ SỬA] Format một Date/string từ database về 'YYYY-MM-DD HH:mm:ss' mà KHÔNG chuyển đổi múi giờ.
 * Nó coi giá trị từ DB là giờ địa phương và chỉ format lại.
 * @param {Date|string} dateFromDB - Date object hoặc string từ database (ví dụ: '2025-06-29 07:00:00.000')
 * @returns {string} 'YYYY-MM-DD HH:mm:ss' (ví dụ: '2025-06-29 07:00:00')
 */
function formatVNDateTimeForClient(dateFromDB) {
  if (!dateFromDB) return "";

  // Dùng moment(dateFromDB) sẽ đọc các thành phần thời gian (năm, tháng, ngày, giờ...)
  // như nó vốn có và chỉ format lại thành chuỗi, không cộng trừ múi giờ.
  // Đây là logic đúng theo yêu cầu trong PROMPT của bạn.
  return moment(dateFromDB).format("YYYY-MM-DD HH:mm:ss");
}

/**
 * Tính end time dựa trên start time và duration (phút).
 * Đây là logic đang hoạt động chính xác trong addMovieShowtimes.
 * @param {string} startDateTimeVN - 'YYYY-MM-DD HH:mm:ss' (giờ Việt Nam)
 * @param {number} durationMinutes - Thời lượng phim (phút)
 * @returns {string} 'YYYY-MM-DD HH:mm:ss' (giờ Việt Nam)
 */
function calculateEndTime(startDateTimeVN, durationMinutes) {
  return moment
    .tz(startDateTimeVN, "YYYY-MM-DD HH:mm:ss", VIETNAM_TIMEZONE)
    .add(durationMinutes, "minutes")
    .format("YYYY-MM-DD HH:mm:ss");
}

/**
 * Format date từ database về giờ Việt Nam (ép timezone Asia/Ho_Chi_Minh) để hiển thị cho client
 * Input: date (Date object hoặc string từ database)
 * Output: 'YYYY-MM-DD HH:mm:ss' (giờ Việt Nam)
 */
function formatVNDateTimeForClientStrict(date) {
  if (!date) return null;
  return moment(date).tz("Asia/Ho_Chi_Minh").format("YYYY-MM-DD HH:mm:ss");
}

/**
 * Format date từ database (UTC) về giờ Việt Nam để hiển thị cho client (strict, không lệch 7 tiếng)
 * Input: date (Date object hoặc string UTC)
 * Output: 'YYYY-MM-DD HH:mm:ss' (giờ Việt Nam)
 */
function formatVNDateTimeForClientStrictUTCtoVN(date) {
  if (!date) return null;
  return moment(date).tz("Asia/Ho_Chi_Minh").format("YYYY-MM-DD HH:mm:ss");
}

module.exports = {
  toVNDateTimeString,
  formatVNDateTimeForClient,
  calculateEndTime,
  formatVNDateTimeForClientStrict,
  formatVNDateTimeForClientStrictUTCtoVN,
};
