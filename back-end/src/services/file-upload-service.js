const cloudinary = require("../config/cloudinary");
const { Account } = require("../models");

// Kiểm tra kết nối Cloudinary
async function checkConnection() {
  try {
    // Lấy thông tin account
    const result = await cloudinary.api.ping();
    return { success: true, result };
  } catch (error) {
    return { success: false, error: error.message };
  }
}

// Upload 1 file
async function uploadSingleFile(buffer, originalname, type = "other") {
  // Xác định folder theo type
  let folder = "cinechao/others";
  if (type === "poster") folder = "cinechao/posters";
  else if (type === "banner") folder = "cinechao/banners";
  else if (type === "avatar") folder = "cinechao/avatars";

  // Lấy định dạng file
  const ext = originalname.split(".").pop();
  const public_id = `${folder}/${Date.now()}_${Math.random()
    .toString(36)
    .substring(2, 8)}`;

  // Upload từ buffer
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder,
        public_id,
        resource_type: "image",
        use_filename: true,
        unique_filename: true,
        overwrite: false,
      },
      (error, result) => {
        if (error) return reject(error);
        resolve(result);
      }
    );
    stream.end(buffer);
  });
}

// Upload nhiều file
async function uploadMultipleFiles(files, type = "other") {
  const results = [];
  for (const file of files) {
    const result = await uploadSingleFile(file.buffer, file.originalname, type);
    results.push(result);
  }
  return results;
}

// Xóa file theo public_id
async function deleteFile(public_id) {
  return cloudinary.uploader.destroy(public_id, { resource_type: "image" });
}

// Sửa file (thực chất là xóa và upload lại)
async function updateFile(public_id, buffer, originalname, type = "other") {
  await deleteFile(public_id);
  return uploadSingleFile(buffer, originalname, type);
}

// Lấy thông tin chi tiết file qua public_id
async function getFileInfo(public_id) {
  return cloudinary.api.resource(public_id, { resource_type: "image" });
}

/**
 * Cập nhật URL avatar cho một tài khoản
 * @param {string} account_id - ID của tài khoản cần cập nhật
 * @param {string} avatar_url - URL mới của avatar
 * @returns {Promise<Account>}
 */
async function updateAccountAvatar(account_id, avatar_url) {
  const account = await Account.findByPk(account_id);
  if (!account) {
    const error = new Error("Không tìm thấy tài khoản.");
    error.statusCode = 404;
    throw error;
  }
  
  // Cập nhật lại avatar_url
  account.avatar_url = avatar_url;
  await account.save();

  // Trả về thông tin tài khoản đã được cập nhật (loại bỏ password)
  const { password_hash, ...userInfo } = account.get({ plain: true });
  return userInfo;
}

module.exports = {
  checkConnection,
  uploadSingleFile,
  uploadMultipleFiles,
  deleteFile,
  updateFile,
  getFileInfo,
  updateAccountAvatar,
};
