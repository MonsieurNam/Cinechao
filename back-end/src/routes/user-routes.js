const express = require("express");
const userController = require("../controllers/user-controller");
const { auth, authorize } = require("../middlewares/auth");
const validate = require("../middlewares/validation");
const userValidator = require("../validators/user-validator");

const router = express.Router();

/**
 * @swagger
 * tags:
 *   - name: Users - Member
 *     description: APIs for member-specific actions
 *   - name: Users - Staff
 *     description: APIs for Admin and Employee actions
 */

/*
|--------------------------------------------------------------------------
| Member Routes
|--------------------------------------------------------------------------
*/

// Lấy thông tin member hiện tại
/**
 * @swagger
 * /api/users/member/profile:
 *   get:
 *     summary: Get current member's profile
 *     tags: [Users - Member]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Successful response with user data
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden
 */
router.get(
  "/member/profile",
  auth,
  authorize("Member", "member"),
  userController.getCurrentUser
);

// Cập nhật thông tin member hiện tại
/**
 * @swagger
 * /api/users/member/profile:
 *   put:
 *     summary: Update current member's profile
 *     tags: [Users - Member]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               full_name:
 *                 type: string
 *               email:
 *                 type: string
 *                 format: email
 *               phone_number:
 *                 type: string
 *               address_detail:
 *                 type: string
 *     responses:
 *       200:
 *         description: Profile updated successfully
 *       400:
 *         description: Validation error
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden
 */
router.put(
  "/member/profile",
  auth,
  authorize("Member", "member"),
  validate(userValidator.updateCurrentUser),
  userController.updateCurrentUser
);

// Xem danh sách vé đã đặt của member
/**
 * @swagger
 * /api/users/member/invoice-tickets:
 *   get:
 *     summary: Get member's booking history
 *     tags: [Users - Member]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 10
 *     responses:
 *       200:
 *         description: A paginated list of invoices
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden
 */
router.get(
  "/member/invoice-tickets",
  auth,
  authorize("Member"),
  userController.getCurrentUserInvoices
);

// Xem lịch sử điểm thưởng của member
/**
 * @swagger
 * /api/users/member/points-history:
 *   get:
 *     summary: Get member's point history
 *     tags: [Users - Member]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 10
 *     responses:
 *       200:
 *         description: A paginated list of score logs
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden
 */
router.get(
  "/member/points-history",
  auth,
  authorize("Member", "member"),
  userController.getCurrentUserPointHistory
);

/**
 * @swagger
 * /api/users/employee/profile:
 *   put:
 *     summary: Update current employee's profile
 *     tags: [Users - Staff]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/UpdateProfilePayload'
 *     responses:
 *       200:
 *         description: Profile updated successfully
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden
 */
router.put(
  "/employee/profile",
  auth,
  authorize("Employee"),
  validate(userValidator.updateCurrentUser),
  userController.updateCurrentUser
);

/*
|--------------------------------------------------------------------------
| Admin Routes
|--------------------------------------------------------------------------
*/

// Lấy danh sách toàn bộ member
/**
 * @swagger
 * /api/users/admin/members:
 *   get:
 *     summary: Get a list of all members (for Admin)
 *     tags: [Users - Admin]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *       - in: query
 *         name: username
 *         schema:
 *           type: string
 *       - in: query
 *         name: email
 *         schema:
 *           type: string
 *       - in: query
 *         name: status
 *         schema:
 *           type: integer
 *           enum: [0, 1]
 *     responses:
 *       200:
 *         description: A paginated list of members
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden
 */
router.get(
  "/admin/members",
  auth,
  authorize("Admin", "admin"),
  userController.getMemberList
);

// Lấy thông tin profile của Admin/Employee
/**
 * @swagger
 * /api/users/profile:
 *   get:
 *     summary: Get current Admin/Employee's profile
 *     tags: [Users - Staff]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Successful response with user data
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden
 */
router.get(
  "/profile",
  auth,
  authorize("Admin", "admin", "Employee", "employee"),
  userController.getCurrentUser
);

/**
 * @swagger
 * /api/users/admin/employees:
 *   get:
 *     summary: Get a list of all employees (for Admin)
 *     tags: [Users - Admin]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *       - in: query
 *         name: username
 *         schema:
 *           type: string
 *       - in: query
 *         name: email
 *         schema:
 *           type: string
 *       - in: query
 *         name: status
 *         schema:
 *           type: integer
 *           enum: [0, 1]
 *     responses:
 *       200:
 *         description: A paginated list of employees
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden
 */
router.get(
  "/admin/employees",
  auth,
  authorize("Admin", "admin"),
  userController.getEmployeeList
);

/**
 * @swagger
 * /api/users/admin/employees:
 *   post:
 *     summary: Tạo tài khoản employee mới (Admin)
 *     tags: [Users - Admin]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               username:
 *                 type: string
 *                 example: nhanvien01
 *               password:
 *                 type: string
 *                 example: matkhau123
 *     responses:
 *       201:
 *         description: Tạo tài khoản employee thành công
 *       400:
 *         description: Username đã tồn tại hoặc dữ liệu không hợp lệ
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden
 */
router.post(
  "/admin/employees",
  auth,
  authorize("Admin", "admin"),
  validate(userValidator.createEmployee),
  userController.createEmployeeAccount
);

module.exports = router;
