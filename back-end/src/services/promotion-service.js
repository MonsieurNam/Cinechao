const { Promotion } = require("../models");
const { v4: uuidv4 } = require("uuid");
const { toVNDateTimeString } = require("../utils/vnDateTime-v02");
const { sequelize } = require("../models");

/**
 * Lấy danh sách tất cả khuyến mãi
 */
const getAllPromotions = async () => {
  return await Promotion.findAll({ order: [["start_time", "DESC"]] });
};

/**
 * Lấy chi tiết khuyến mãi theo ID
 */
const getPromotionById = async (promotionId) => {
  return await Promotion.findByPk(promotionId);
};

/**
 * Tạo khuyến mãi mới
 */
const createPromotion = async (promotionData) => {
  let { start_time, end_time, ...rest } = promotionData;
  const { v4: uuidv4 } = require("uuid");
  const { toVNDateTimeString } = require("../utils/vnDateTime-v02");
  const promotion_id = uuidv4();

  // Chuẩn hóa start_time, end_time về string 'YYYY-MM-DD HH:mm:ss'
  if (typeof start_time === "string") {
    if (/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/.test(start_time)) {
      const [date, time] = start_time.split(" ");
      start_time = toVNDateTimeString(date, time);
    } else {
      let date = start_time.substring(0, 10);
      let time = start_time.substring(11, 19);
      start_time = toVNDateTimeString(date, time);
    }
  }
  if (typeof end_time === "string") {
    if (/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/.test(end_time)) {
      const [date, time] = end_time.split(" ");
      end_time = toVNDateTimeString(date, time);
    } else {
      let date = end_time.substring(0, 10);
      let time = end_time.substring(11, 19);
      end_time = toVNDateTimeString(date, time);
    }
  }
  console.log(
    "[DEBUG][Promotion.create][RAW] FINAL DB start_time:",
    start_time,
    "end_time:",
    end_time
  );

  // Dùng raw query để insert
  const insertQuery = `
    INSERT INTO PROMOTION (
      PROMOTION_ID, PROMOTION_CODE, TITLE, DISCOUNT_LEVEL, DETAIL, START_TIME, END_TIME, IMAGE, QUANTITY
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?);
  `;
  await sequelize.query(insertQuery, {
    replacements: [
      promotion_id,
      rest.promotion_code,
      rest.title,
      rest.discount_level,
      rest.detail,
      start_time,
      end_time,
      rest.image,
      rest.quantity,
    ],
    type: sequelize.QueryTypes.INSERT,
  });

  // Trả về bản ghi vừa insert
  const [results] = await sequelize.query(
    `SELECT * FROM PROMOTION WHERE PROMOTION_ID = ?`,
    {
      replacements: [promotion_id],
      type: sequelize.QueryTypes.SELECT,
    }
  );
  return results;
};

/**
 * Cập nhật khuyến mãi
 */
const updatePromotion = async (promotionId, updateData) => {
  let { start_time, end_time, ...rest } = updateData;
  // Chuẩn hóa start_time, end_time về string 'YYYY-MM-DD HH:mm:ss' nếu có
  if (typeof start_time === "string") {
    if (/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/.test(start_time)) {
      const [date, time] = start_time.split(" ");
      start_time = toVNDateTimeString(date, time);
    } else {
      let date = start_time.substring(0, 10);
      let time = start_time.substring(11, 19);
      start_time = toVNDateTimeString(date, time);
    }
  }
  if (typeof end_time === "string") {
    if (/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/.test(end_time)) {
      const [date, time] = end_time.split(" ");
      end_time = toVNDateTimeString(date, time);
    } else {
      let date = end_time.substring(0, 10);
      let time = end_time.substring(11, 19);
      end_time = toVNDateTimeString(date, time);
    }
  }
  // Build dynamic SET clause
  const fields = [];
  const values = [];
  if (rest.promotion_code !== undefined) {
    fields.push("PROMOTION_CODE = ?");
    values.push(rest.promotion_code);
  }
  if (rest.title !== undefined) {
    fields.push("TITLE = ?");
    values.push(rest.title);
  }
  if (rest.discount_level !== undefined) {
    fields.push("DISCOUNT_LEVEL = ?");
    values.push(rest.discount_level);
  }
  if (rest.detail !== undefined) {
    fields.push("DETAIL = ?");
    values.push(rest.detail);
  }
  if (start_time !== undefined) {
    fields.push("START_TIME = ?");
    values.push(start_time);
  }
  if (end_time !== undefined) {
    fields.push("END_TIME = ?");
    values.push(end_time);
  }
  if (rest.image !== undefined) {
    fields.push("IMAGE = ?");
    values.push(rest.image);
  }
  if (rest.quantity !== undefined) {
    fields.push("QUANTITY = ?");
    values.push(rest.quantity);
  }
  if (fields.length === 0) {
    // Không có gì để update
    const [results] = await sequelize.query(
      `SELECT * FROM PROMOTION WHERE PROMOTION_ID = ?`,
      {
        replacements: [promotionId],
        type: sequelize.QueryTypes.SELECT,
      }
    );
    return results;
  }
  const updateQuery = `UPDATE PROMOTION SET ${fields.join(
    ", "
  )} WHERE PROMOTION_ID = ?`;
  await sequelize.query(updateQuery, {
    replacements: [...values, promotionId],
    type: sequelize.QueryTypes.UPDATE,
  });
  // Trả về bản ghi vừa update
  const [results] = await sequelize.query(
    `SELECT * FROM PROMOTION WHERE PROMOTION_ID = ?`,
    {
      replacements: [promotionId],
      type: sequelize.QueryTypes.SELECT,
    }
  );
  return results;
};

/**
 * Xóa khuyến mãi
 */
const deletePromotion = async (promotionId) => {
  const promotion = await Promotion.findByPk(promotionId);
  if (!promotion) return false;
  await promotion.destroy();
  return true;
};

/**
 * Kiểm tra mã khuyến mãi đã tồn tại chưa
 */
const checkPromotionCodeExists = async (promotion_code, excludeId = null) => {
  const whereClause = { promotion_code };
  if (excludeId) {
    whereClause.promotion_id = { [require("sequelize").Op.ne]: excludeId };
  }
  const existing = await Promotion.findOne({ where: whereClause });
  return !!existing;
};

module.exports = {
  getAllPromotions,
  getPromotionById,
  createPromotion,
  updatePromotion,
  deletePromotion,
  checkPromotionCodeExists,
};
