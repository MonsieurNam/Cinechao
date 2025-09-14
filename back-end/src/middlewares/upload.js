const multer = require("multer");
const path = require("path");

// Định nghĩa các định dạng file hợp lệ
const allowedTypes = ["image/jpeg", "image/png", "image/webp", "image/jfif"];

// Cấu hình storage (lưu vào bộ nhớ RAM, không lưu ổ cứng)
const storage = multer.memoryStorage();

// Middleware kiểm tra file
const fileFilter = (req, file, cb) => {
  if (!allowedTypes.includes(file.mimetype)) {
    return cb(
      new Error("Chỉ cho phép upload file jpg, png, webp, jfif!"),
      false
    );
  }
  cb(null, true);
};

// Giới hạn dung lượng file: 5MB
const limits = { fileSize: 5 * 1024 * 1024 };

const upload = multer({ storage, fileFilter, limits });

// Middleware cho upload single file (fieldName: 'file')
const uploadSingle = (fieldName = "file") => upload.single(fieldName);

// Middleware cho upload multiple file (fieldName: 'files')
const uploadMultiple = (fieldName = "files", maxCount = 10) =>
  upload.array(fieldName, maxCount);

module.exports = {
  uploadSingle,
  uploadMultiple,
};
