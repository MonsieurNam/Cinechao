/**
 * Utility functions để xử lý ngày giờ trong toàn bộ ứng dụng
 */

const moment = require("moment-timezone");

// Timezone của Việt Nam
const VIETNAM_TIMEZONE = "Asia/Ho_Chi_Minh";

/**
 * Convert một string date từ client về Date object chuẩn với timezone VN
 * @param {string} dateString - Date string từ client (format: YYYY-MM-DD)
 * @returns {Date} Date object đã được set đúng timezone
 */
const parseClientDate = (dateString) => {
  if (!dateString) return null;
  return moment.tz(dateString, VIETNAM_TIMEZONE).toDate();
};

/**
 * Convert một string datetime từ client về Date object chuẩn với timezone VN
 * @param {string} dateTimeString - Datetime string từ client (format: YYYY-MM-DD HH:mm:ss)
 * @returns {Date} Date object đã được set đúng timezone
 */
const parseClientDateTime = (dateTimeString) => {
  if (!dateTimeString) return null;
  // Explicitly provide the format to ensure correct parsing
  const format = "YYYY-MM-DD HH:mm:ss";
  const dateTime = moment.tz(dateTimeString, format, VIETNAM_TIMEZONE);
  return dateTime.isValid() ? dateTime.toDate() : null;
};

/**
 * Format Date object để hiển thị ngày cho client
 * @param {Date} date - Date object cần format
 * @returns {string} Ngày đã được format (VD: 2024-10-26)
 */
const formatDateForClient = (date) => {
  if (!date) return "";
  return moment(date).tz(VIETNAM_TIMEZONE).format("YYYY-MM-DD");
};

/**
 * Format Date object để hiển thị giờ cho client
 * @param {Date} date - Date object cần format
 * @returns {string} Giờ đã được format (VD: 14:30)
 */
const formatTimeForClient = (date) => {
  if (!date) return "";
  return moment(date).tz(VIETNAM_TIMEZONE).format("HH:mm");
};

/**
 * Format Date object để hiển thị ngày giờ đầy đủ cho client
 * @param {Date|string} date - Date object hoặc string UTC/local từ SQL Server/raw query
 * @returns {string} Ngày giờ đã được format (VD: 2024-10-26 14:30:00)
 */
const formatDateTimeForClient = (date) => {
  if (!date) return "";
  // Nếu date là string ISO UTC (có 'T' và 'Z'), convert sang VN
  if (typeof date === "string" && date.includes("T") && date.endsWith("Z")) {
    return moment.utc(date).tz(VIETNAM_TIMEZONE).format("YYYY-MM-DD HH:mm:ss");
  }
  // Nếu là local time (SQL Server trả về dạng 'YYYY-MM-DD HH:mm:ss.SSS'), chỉ format lại
  return moment(date).format("YYYY-MM-DD HH:mm:ss");
};

/**
 * Tạo range cho một ngày (từ 00:00:00 đến 23:59:59) - Format cho SQL Server
 * @param {string} dateString - Ngày cần tạo range (format: YYYY-MM-DD)
 * @returns {Object} Object chứa startDate và endDate
 */
const createDateRange = (dateString) => {
  // Tạo date string format mà SQL Server hiểu được (không có timezone)
  const startDate = moment
    .tz(dateString, VIETNAM_TIMEZONE)
    .startOf("day")
    .format("YYYY-MM-DD HH:mm:ss");
  const endDate = moment
    .tz(dateString, VIETNAM_TIMEZONE)
    .endOf("day")
    .format("YYYY-MM-DD HH:mm:ss");
  return { startDate, endDate };
};

/**
 * Tạo range cho một khung giờ cụ thể với tolerance - Format cho SQL Server
 * @param {string} dateString - Ngày của khung giờ (format: YYYY-MM-DD)
 * @param {string} timeString - Giờ cần check (format: HH:mm)
 * @param {number} toleranceMinutes - Số phút tolerance trước và sau (default: 30)
 * @returns {Object} Object chứa startTime và endTime
 */
const createTimeSlotRange = (dateString, timeString, toleranceMinutes = 30) => {
  // Tạo base time với timezone VN, format thành string mà SQL Server hiểu được
  const baseTime = moment.tz(
    `${dateString} ${timeString}`,
    "YYYY-MM-DD HH:mm",
    VIETNAM_TIMEZONE
  );
  const startTime = baseTime
    .clone()
    .subtract(toleranceMinutes, "minutes")
    .format("YYYY-MM-DD HH:mm:ss");
  const endTime = baseTime
    .clone()
    .add(toleranceMinutes, "minutes")
    .format("YYYY-MM-DD HH:mm:ss");
  return { startTime, endTime };
};

/**
 * Kiểm tra xem một string có phải là date hợp lệ không
 * @param {string} dateString - String cần kiểm tra
 * @returns {boolean} true nếu là date hợp lệ
 */
const isValidDate = (dateString) => {
  return moment(dateString, "YYYY-MM-DD", true).isValid();
};

/**
 * Kiểm tra xem một string có phải là time hợp lệ không
 * @param {string} timeString - String cần kiểm tra (format: HH:mm)
 * @returns {boolean} true nếu là time hợp lệ
 */
const isValidTime = (timeString) => {
  return moment(timeString, "HH:mm", true).isValid();
};

/**
 * Kết hợp ngày (YYYY-MM-DD) và giờ (HH:mm) thành đối tượng Date theo timezone VN
 * @param {string} dateString
 * @param {string} timeString
 * @returns {Date|null}
 */
const combineDateTime = (dateString, timeString) => {
  if (!isValidDate(dateString) || !isValidTime(timeString)) return null;

  const combined = moment.tz(
    `${dateString} ${timeString}`,
    "YYYY-MM-DD HH:mm",
    VIETNAM_TIMEZONE
  );
  return combined.isValid() ? combined.toDate() : null;
};

/**
 * [SỬA LOGIC] Kết hợp ngày và giờ thành một chuỗi ISO 8601 UTC.
 * @param {string} dateString - "YYYY-MM-DD"
 * @param {string} timeString - "HH:mm"
 * @returns {string|null} Chuỗi ISO 8601 (VD: '2025-08-01T08:00:00.000Z')
 */
const combineDateTimeToISO_UTC = (dateString, timeString) => {
  if (!isValidDate(dateString) || !isValidTime(timeString)) {
    return null;
  }
  // Nối chuỗi trực tiếp và thêm 'Z' để chỉ định đây là giờ UTC
  // Cách này đảm bảo '08:00' được hiểu là '08:00 UTC'
  const isoString = `${dateString}T${timeString}:00.000Z`;

  // Kiểm tra lại xem chuỗi vừa tạo có hợp lệ không
  if (isNaN(new Date(isoString).getTime())) {
    return null;
  }

  return isoString;
};

/**
 * [NEW] Combines a date and time string from a specific timezone and converts it to a UTC ISO string.
 * This is the safest format for database insertion.
 * @param {string} dateString - "YYYY-MM-DD"
 * @param {string} timeString - "HH:mm"
 * @returns {string|null} A full UTC ISO 8601 string (e.g., '2025-08-01T12:00:00.000Z')
 */
const combineAndConvertToUTCISO = (dateString, timeString) => {
  if (!isValidDate(dateString) || !isValidTime(timeString)) {
    return null;
  }
  // 1. Interpret the date/time as being in the Vietnam timezone.
  const localDateTime = moment.tz(
    `${dateString} ${timeString}`,
    "YYYY-MM-DD HH:mm",
    VIETNAM_TIMEZONE
  );

  if (!localDateTime.isValid()) {
    return null;
  }

  // 2. Convert to UTC and format as a standard ISO string.
  return localDateTime.utc().toISOString();
};

module.exports = {
  parseClientDate,
  parseClientDateTime,
  formatDateForClient,
  formatTimeForClient,
  formatDateTimeForClient,
  createDateRange,
  createTimeSlotRange,
  isValidDate,
  isValidTime,
  combineDateTime,
  combineAndConvertToUTCISO,
  combineDateTimeToISO_UTC,
};
