const express = require("express");
const router = express.Router();
const fileUploadController = require("../controllers/file-upload-controller");
const { uploadSingle, uploadMultiple } = require("../middlewares/upload");

/**
 * @openapi
 * tags:
 *   name: FileUpload
 *   description: File upload & image management API on Cloudinary
 */

// =======================================================
// == CÁC ROUTE CỤ THỂ (STATIC ROUTES) ĐẶT LÊN TRÊN CÙNG ==
// =======================================================

/**
 * @openapi
 * /api/files/check-connection:
 *   get:
 *     summary: "Check Cloudinary connection"
 *     tags: [FileUpload]
 *     responses:
 *       200:
 *         description: Cloudinary connection successful
 *       500:
 *         description: Cloudinary connection failed
 */
router.get("/check-connection", fileUploadController.checkConnection);

/**
 * @openapi
 * /api/files/upload-single:
 *   post:
 *     summary: "Upload a single image file (poster/banner/avatar)"
 *     tags: [FileUpload]
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               file:
 *                 type: string
 *                 format: binary
 *               type:
 *                 type: string
 *                 enum: [poster, banner, avatar, other]
 *                 default: other
 *                 description: "Image type (poster, banner, avatar, other)"
 *     responses:
 *       201:
 *         description: File uploaded successfully
 *       400:
 *         description: No file uploaded
 */
router.post(
  "/upload-single",
  uploadSingle("file"),
  fileUploadController.uploadSingle
);

/**
 * @openapi
 * /api/files/upload-multiple:
 *   post:
 *     summary: "Upload multiple image files (all same type: poster/banner/avatar/other)"
 *     tags: [FileUpload]
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               files:
 *                 type: array
 *                 items:
 *                   type: string
 *                   format: binary
 *               type:
 *                 type: string
 *                 enum: [poster, banner, avatar, other]
 *                 default: other
 *                 description: "Type applied to all uploaded files"
 *     responses:
 *       201:
 *         description: Multiple files uploaded successfully
 *       400:
 *         description: No files uploaded
 */
router.post(
  "/upload-multiple",
  uploadMultiple("files", 10),
  fileUploadController.uploadMultiple
);

/**
 * @openapi
 * /api/files/update-avatar:
 *   put:
 *     summary: "Cập nhật URL avatar cho một tài khoản"
 *     tags: [FileUpload]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               account_id:
 *                 type: string
 *                 format: uuid
 *                 description: "ID của tài khoản cần cập nhật avatar"
 *               avatar_url:
 *                 type: string
 *                 format: uri
 *                 description: "URL mới của ảnh avatar (thường là URL từ Cloudinary sau khi upload)"
 *             required:
 *               - account_id
 *               - avatar_url
 *     responses:
 *       200:
 *         description: Cập nhật avatar thành công
 *       400:
 *         description: Thiếu thông tin cần thiết
 *       404:
 *         description: Không tìm thấy tài khoản
 */
router.put("/update-avatar", fileUploadController.updateAccountAvatar);

// =========================================================
// == CÁC ROUTE CÓ THAM SỐ ĐỘNG (DYNAMIC ROUTES) ĐẶT Ở DƯỚI ==
// =========================================================

/**
 * @openapi
 * /api/files/{public_id}:
 *   get:
 *     summary: "Get file info by public_id"
 *     tags: [FileUpload]
 *     parameters:
 *       - in: path
 *         name: public_id
 *         required: true
 *         schema:
 *           type: string
 *         description: public_id of the file on Cloudinary
 *     responses:
 *       200:
 *         description: File info retrieved successfully
 *       404:
 *         description: File not found
 */
router.get("/:public_id", fileUploadController.getFileInfo);

/**
 * @openapi
 * /api/files/{public_id}:
 *   put:
 *     summary: "Update file (delete and re-upload)"
 *     tags: [FileUpload]
 *     parameters:
 *       - in: path
 *         name: public_id
 *         required: true
 *         schema:
 *           type: string
 *         description: public_id of the file on Cloudinary
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               file:
 *                 type: string
 *                 format: binary
 *               type:
 *                 type: string
 *                 enum: [poster, banner, avatar, other]
 *                 default: other
 *                 description: "Image type (poster, banner, avatar, other)"
 *     responses:
 *       200:
 *         description: File updated successfully
 *       400:
 *         description: Missing public_id or file
 */
router.put(
  "/:public_id",
  uploadSingle("file"),
  fileUploadController.updateFile
);

/**
 * @openapi
 * /api/files/{public_id}:
 *   delete:
 *     summary: "Delete file by public_id"
 *     tags: [FileUpload]
 *     parameters:
 *       - in: path
 *         name: public_id
 *         required: true
 *         schema:
 *           type: string
 *         description: public_id of the file on Cloudinary
 *     responses:
 *       200:
 *         description: File deleted successfully
 *       404:
 *         description: File not found
 */
router.delete("/:public_id", fileUploadController.deleteFile);

module.exports = router;