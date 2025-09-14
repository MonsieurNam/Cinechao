const promotionService = require("../services/promotion-service");
const { formatVNDateTimeForClient } = require("../utils/vnDateTime-v02");

/**
 * Lấy danh sách tất cả khuyến mãi
 */
const getAllPromotions = async (req, res, next) => {
  try {
    const promotions = await promotionService.getAllPromotions();
    // Format lại start_time và end_time cho từng promotion
    const formattedPromotions = promotions.map((promo) => ({
      ...promo.toJSON(),
      start_time: formatVNDateTimeForClient(promo.start_time),
      end_time: formatVNDateTimeForClient(promo.end_time),
    }));
    res.status(200).json({
      success: true,
      message: "Promotion list fetched successfully",
      data: formattedPromotions,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Thêm khuyến mãi mới
 */
const createPromotion = async (req, res, next) => {
  try {
    if (
      await promotionService.checkPromotionCodeExists(req.body.promotion_code)
    ) {
      return res.status(409).json({
        success: false,
        error: { message: "Promotion code already exists" },
      });
    }
    const newPromotion = await promotionService.createPromotion(req.body);
    // Chuẩn hóa format datetime trả về client
    const formattedPromotion = {
      ...newPromotion,
      START_TIME: formatVNDateTimeForClient(newPromotion.START_TIME),
      END_TIME: formatVNDateTimeForClient(newPromotion.END_TIME),
    };
    res.status(201).json({
      success: true,
      message: "Promotion created successfully",
      data: formattedPromotion,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Sửa khuyến mãi
 */
const updatePromotion = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (
      req.body.promotion_code &&
      (await promotionService.checkPromotionCodeExists(
        req.body.promotion_code,
        id
      ))
    ) {
      return res.status(409).json({
        success: false,
        error: { message: "Promotion code already exists" },
      });
    }
    const updatedPromotion = await promotionService.updatePromotion(
      id,
      req.body
    );
    if (!updatedPromotion) {
      return res.status(404).json({
        success: false,
        error: { message: `Promotion with ID ${id} not found` },
      });
    }
    // Format lại datetime, chỉ trả về UPPER CASE
    const formattedPromotion = {
      ...updatedPromotion,
      START_TIME: formatVNDateTimeForClient(
        updatedPromotion.START_TIME || updatedPromotion.start_time
      ),
      END_TIME: formatVNDateTimeForClient(
        updatedPromotion.END_TIME || updatedPromotion.end_time
      ),
    };
    // Xóa trường lower case nếu có
    delete formattedPromotion.start_time;
    delete formattedPromotion.end_time;
    res.status(200).json({
      success: true,
      message: "Promotion updated successfully",
      data: formattedPromotion,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Xóa khuyến mãi
 */
const deletePromotion = async (req, res, next) => {
  try {
    const { id } = req.params;
    const wasDeleted = await promotionService.deletePromotion(id);
    if (!wasDeleted) {
      return res.status(404).json({
        success: false,
        error: { message: `Promotion with ID ${id} not found` },
      });
    }
    res.status(200).json({
      success: true,
      message: "Promotion deleted successfully",
      data: null,
    });
  } catch (error) {
    // Check for MSSQL foreign key constraint error
    if (
      error.original &&
      error.original.message &&
      error.original.message.includes("REFERENCE constraint") &&
      error.original.message.includes("INVOICE")
    ) {
      return res.status(400).json({
        success: false,
        error: {
          message: "This promotion has been used and cannot be deleted.",
        },
      });
    }
    next(error);
  }
};

/**
 * Lấy chi tiết khuyến mãi theo promotion_id
 */
const getPromotionDetails = async (req, res, next) => {
  try {
    const { id } = req.params;
    const promotion = await promotionService.getPromotionById(id);
    if (!promotion) {
      return res.status(404).json({
        success: false,
        error: { message: `Promotion with ID ${id} not found` },
      });
    }
    // Format lại datetime trả về client
    const formattedPromotion = {
      ...promotion.toJSON(),
      start_time: formatVNDateTimeForClient(promotion.start_time),
      end_time: formatVNDateTimeForClient(promotion.end_time),
    };
    res.status(200).json({
      success: true,
      message: "Promotion details fetched successfully",
      data: formattedPromotion,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * [USER/EMPLOYEE] Lấy danh sách tất cả khuyến mãi
 */
const getPromotionsForUser = async (req, res, next) => {
  try {
    const promotions = await promotionService.getAllPromotions();
    const formattedPromotions = promotions.map((promo) => ({
      ...promo.toJSON(),
      start_time: formatVNDateTimeForClient(promo.start_time),
      end_time: formatVNDateTimeForClient(promo.end_time),
    }));
    res.status(200).json({
      success: true,
      message: "Lấy danh sách khuyến mãi thành công.",
      data: formattedPromotions,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * [USER/EMPLOYEE] Lấy chi tiết một khuyến mãi
 */
const getPromotionDetailsForUser = async (req, res, next) => {
  try {
    const { id } = req.params;
    const promotion = await promotionService.getPromotionById(id);
    if (!promotion) {
      return res.status(404).json({
        success: false,
        error: { message: `Không tìm thấy khuyến mãi với ID ${id}` },
      });
    }
    const formattedPromotion = {
      ...promotion.toJSON(),
      start_time: formatVNDateTimeForClient(promotion.start_time),
      end_time: formatVNDateTimeForClient(promotion.end_time),
    };
    res.status(200).json({
      success: true,
      message: "Lấy chi tiết khuyến mãi thành công.",
      data: formattedPromotion,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAllPromotions,
  createPromotion,
  updatePromotion,
  deletePromotion,
  getPromotionDetails,
  getPromotionsForUser,
  getPromotionDetailsForUser,
};
