// src/utils/vnDateTime.js (Sửa lại bằng phương pháp thủ công)

const moment = require("moment-timezone");
const VIETNAM_TIMEZONE = "Asia/Ho_Chi_Minh";

/**
 * Ghép ngày và giờ (string) thành chuỗi local time (giờ Việt Nam) chuẩn để insert vào SQL Server.
 */
function toVNDateTimeString(date, time) {
  if (!date || !time) return null;
  return moment
    .tz(`${date} ${time}`, "YYYY-MM-DD HH:mm", VIETNAM_TIMEZONE)
    .format("YYYY-MM-DD HH:mm:ss");
}

/**
 * [ĐÃ SỬA LẠI HOÀN TOÀN] Format một Date/string từ database về 'YYYY-MM-DD HH:mm:ss' bằng cách xử lý chuỗi.
 * Cách này sẽ bỏ qua mọi vấn đề về múi giờ.
 * @param {Date|string} dateFromDB - Date object hoặc string từ database
 * @returns {string} 'YYYY-MM-DD HH:mm:ss'
 */
function formatVNDateTimeForClient(dateFromDB) {
  if (!dateFromDB) return "";

  // Chuyển đối tượng Date thành chuỗi ISO chuẩn (YYYY-MM-DDTHH:mm:ss.sssZ)
  const isoString = new Date(dateFromDB).toISOString();

  // Tách ngày và giờ ra từ chuỗi ISO
  const datePart = isoString.substring(0, 10); // Lấy 'YYYY-MM-DD'
  const timePart = isoString.substring(11, 19); // Lấy 'HH:mm:ss'

  // Ghép chúng lại với dấu cách
  return `${datePart} ${timePart}`;
}

/**
 * Tính end time dựa trên start time và duration (phút).
 */
function calculateEndTime(startDateTimeVN, durationMinutes) {
  if (!startDateTimeVN || !durationMinutes) return null;
  const startMoment = moment.tz(
    startDateTimeVN,
    "YYYY-MM-DD HH:mm:ss",
    VIETNAM_TIMEZONE
  );
  return startMoment.isValid()
    ? startMoment.add(durationMinutes, "minutes").format("YYYY-MM-DD HH:mm:ss")
    : null;
}

module.exports = {
  toVNDateTimeString,
  formatVNDateTimeForClient,
  calculateEndTime,
};
