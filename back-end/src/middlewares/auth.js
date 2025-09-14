// src/middlewares/auth.js (Đã cập nhật)
const jwt = require("jsonwebtoken");
const { ApiError } = require("../utils/ApiError");

const auth = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      throw new ApiError(
        401,
        "Invalid authentication request. Please provide a valid token."
      );
    }

    const token = authHeader.split(" ")[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Gán thông tin user (được giải mã từ token) vào request
    // Giả sử token của bạn chứa thông tin như id, role, v.v.
    req.user = decoded;

    next();
  } catch (error) {
    if (error.name === "JsonWebTokenError") {
      next(new ApiError(401, "Invalid token."));
    } else if (error.name === "TokenExpiredError") {
      next(new ApiError(401, "Token has expired."));
    } else {
      next(error);
    }
  }
};

/**
 * Middleware để kiểm tra vai trò của người dùng.
 * @param  {...string} roles - Danh sách các vai trò được phép truy cập.
 */
const authorize = (...roles) => {
  return (req, res, next) => {
    // req.user được gán từ middleware 'auth' ở trên
    if (!req.user || !req.user.role) {
      return next(
        new ApiError(403, "You do not have permission to access this resource.")
      );
    }

    // Make the role check case-insensitive to prevent data consistency issues
    const userRole = req.user.role.toLowerCase();
    const allowedRoles = roles.map((role) => role.toLowerCase());

    if (!allowedRoles.includes(userRole)) {
      // Nếu vai trò của user không nằm trong danh sách được phép
      return next(
        new ApiError(403, "You do not have permission to access this resource.")
      );
    }
    next();
  };
};

// Đổi tên export để ngắn gọn và nhất quán
module.exports = {
  auth,
  authorize,
};
