const fileUploadService = require("../services/file-upload-service");

// Check connection Cloudinary
const checkConnection = async (req, res) => {
  const result = await fileUploadService.checkConnection();
  if (result.success) {
    return res.status(200).json({
      success: true,
      message: "Cloudinary connection successful!",
      data: result.result,
    });
  }
  return res.status(500).json({
    success: false,
    message: "Cloudinary connection failed!",
    error: result.error,
  });
};

// Upload single file
const uploadSingle = async (req, res) => {
  try {
    const { type = "other", oldUrl } = req.body;
    if (!req.file) {
      return res
        .status(400)
        .json({ success: false, message: "No file uploaded!" });
    }
    // Nếu có oldUrl, tách public_id và xóa ảnh cũ
    if (oldUrl) {
      const matches = oldUrl.match(/upload\/v\d+\/(.+)\.[a-zA-Z0-9]+$/);
      const oldPublicId = matches ? matches[1] : null;
      if (oldPublicId) {
        await fileUploadService.deleteFile(oldPublicId);
      }
    }
    const result = await fileUploadService.uploadSingleFile(
      req.file.buffer,
      req.file.originalname,
      type
    );
    res.status(201).json({
      success: true,
      message: "File uploaded successfully!",
      data: result,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "File upload failed!",
      error: error.message,
    });
  }
};

// Upload multiple files (all same type)
const uploadMultiple = async (req, res) => {
  try {
    const { type = "other" } = req.body;
    if (!req.files || req.files.length === 0) {
      return res
        .status(400)
        .json({ success: false, message: "No files uploaded!" });
    }
    const results = [];
    for (let i = 0; i < req.files.length; i++) {
      const file = req.files[i];
      const result = await fileUploadService.uploadSingleFile(
        file.buffer,
        file.originalname,
        type
      );
      results.push(result);
    }
    res.status(201).json({
      success: true,
      message: "Multiple files uploaded successfully!",
      data: results,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Multiple file upload failed!",
      error: error.message,
    });
  }
};

// Delete file
const deleteFile = async (req, res) => {
  try {
    const { public_id } = req.params;
    if (!public_id) {
      return res
        .status(400)
        .json({ success: false, message: "Missing public_id!" });
    }
    const result = await fileUploadService.deleteFile(public_id);
    if (result.result === "ok") {
      res.status(200).json({
        success: true,
        message: "File deleted successfully!",
        data: result,
      });
    } else {
      res.status(404).json({
        success: false,
        message: "File not found or already deleted!",
        data: result,
      });
    }
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "File deletion failed!",
      error: error.message,
    });
  }
};

// Update file (delete and re-upload)
const updateFile = async (req, res) => {
  try {
    const { public_id } = req.params;
    const { type = "other" } = req.body;
    if (!public_id || !req.file) {
      return res
        .status(400)
        .json({ success: false, message: "Missing public_id or file!" });
    }
    const result = await fileUploadService.updateFile(
      public_id,
      req.file.buffer,
      req.file.originalname,
      type
    );
    res.status(200).json({
      success: true,
      message: "File updated successfully!",
      data: result,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "File update failed!",
      error: error.message,
    });
  }
};

// Get file info by public_id
const getFileInfo = async (req, res) => {
  try {
    const { public_id } = req.params;
    if (!public_id) {
      return res
        .status(400)
        .json({ success: false, message: "Missing public_id!" });
    }
    const result = await fileUploadService.getFileInfo(public_id);
    res.status(200).json({
      success: true,
      message: "File info retrieved successfully!",
      data: result,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to retrieve file info!",
      error: error.message,
    });
  }
};

/**
 *Controller để cập nhật URL avatar
 */
const updateAccountAvatar = async (req, res, next) => {
    try {
        const { account_id, avatar_url } = req.body;

        if (!account_id || !avatar_url) {
            return res.status(400).json({ success: false, message: "Thiếu account_id hoặc avatar_url!" });
        }
        
        // Có thể thêm validation cho URL ở đây nếu cần
        
        const updatedAccount = await fileUploadService.updateAccountAvatar(account_id, avatar_url);
        
        res.status(200).json({
            success: true,
            message: "Cập nhật avatar thành công!",
            data: updatedAccount
        });

    } catch (error) {
        // Chuyển lỗi cho middleware xử lý lỗi chung
        next(error); 
    }
};

module.exports = {
  checkConnection,
  uploadSingle,
  uploadMultiple,
  deleteFile,
  updateFile,
  getFileInfo,
  updateAccountAvatar,
};
