const express = require("express");
const router = express.Router();

const employeeController = require("../controllers/employee-controller");
const {
  validateCreateEmployee,
  validateUpdateEmployee,
  validateDeleteEmployee,
} = require("../validators/employee-validator");
const { auth, authorize } = require("../middlewares/auth");

/**
 * @openapi
 * tags:
 *   name: Employees
 *   description: API for managing employees
 */

/**
 * @openapi
 * /api/employees:
 *   get:
 *     summary: Get all employees (Admin only)
 *     tags: [Employees]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Employee list retrieved successfully.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: "Employee list retrieved successfully"
 *                 data:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       account_id:
 *                         type: string
 *                         example: "uuid-here"
 *                       username:
 *                         type: string
 *                         example: "employee1"
 *                       email:
 *                         type: string
 *                         example: "employee@example.com"
 *                       full_name:
 *                         type: string
 *                         example: "Nguyen Van A"
 *                       phone_number:
 *                         type: string
 *                         example: "0123456789"
 *                       role:
 *                         type: object
 *                         properties:
 *                           role_id:
 *                             type: integer
 *                             example: 2
 *                           role_name:
 *                             type: string
 *                             example: "Employee"
 *                 pagination:
 *                   type: object
 *                   properties:
 *                     totalItems:
 *                       type: integer
 *                     totalPages:
 *                       type: integer
 *                     currentPage:
 *                       type: integer
 *                 admin_only:
 *                   type: boolean
 *                   example: true
 *       401:
 *         description: Unauthorized.
 *       403:
 *         description: Forbidden.
 */
router.get("/", auth, authorize("admin"), employeeController.getAllEmployees);

/**
 * @openapi
 * /api/employees:
 *   post:
 *     summary: Create a new employee (Admin only)
 *     tags: [Employees]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - username
 *               - password
 *               - email
 *               - full_name
 *               - phone_number
 *             properties:
 *               username:
 *                 type: string
 *                 minLength: 4
 *                 maxLength: 32
 *                 example: "employee1"
 *               password:
 *                 type: string
 *                 minLength: 6
 *                 example: "password123"
 *               email:
 *                 type: string
 *                 format: email
 *                 example: "employee@example.com"
 *               full_name:
 *                 type: string
 *                 example: "Nguyen Van A"
 *               phone_number:
 *                 type: string
 *                 example: "0123456789"
 *               address_detail:
 *                 type: string
 *                 example: "123 ABC Street, District 1, HCMC"
 *     responses:
 *       201:
 *         description: Employee created successfully.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: "Employee created successfully"
 *                 data:
 *                   type: object
 *                   properties:
 *                     account_id:
 *                       type: string
 *                       example: "uuid-here"
 *                     username:
 *                       type: string
 *                       example: "employee1"
 *                     email:
 *                       type: string
 *                       example: "employee@example.com"
 *                     full_name:
 *                       type: string
 *                       example: "Nguyen Van A"
 *                     phone_number:
 *                       type: string
 *                       example: "0123456789"
 *                     address_detail:
 *                       type: string
 *                       example: "123 ABC Street, District 1, HCMC"
 *                     role_id:
 *                       type: integer
 *                       example: 2
 *                     status:
 *                       type: integer
 *                       example: 1
 *                     created_at:
 *                       type: string
 *                       example: "2025-07-08 19:55:40"
 *                     role:
 *                       type: object
 *                       properties:
 *                         role_id:
 *                           type: integer
 *                           example: 2
 *                         role_name:
 *                           type: string
 *                           example: "employee"
 *                 admin_only:
 *                   type: boolean
 *                   example: true
 *       400:
 *         description: Invalid data provided.
 *       401:
 *         description: Unauthorized.
 *       403:
 *         description: Forbidden.
 *       409:
 *         description: Username or email already exists.
 */
router.post(
  "/",
  auth,
  authorize("admin"),
  validateCreateEmployee,
  employeeController.createEmployee
);

/**
 * @openapi
 * /api/employees/{id}:
 *   put:
 *     summary: Update employee information (Admin only)
 *     tags: [Employees]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Employee ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               email:
 *                 type: string
 *                 format: email
 *                 example: "employee_updated@example.com"
 *               full_name:
 *                 type: string
 *                 example: "Nguyen Van B"
 *               phone_number:
 *                 type: string
 *                 example: "0987654321"
 *               address_detail:
 *                 type: string
 *                 example: "456 XYZ Street, District 2, HCMC"
 *     responses:
 *       200:
 *         description: Employee updated successfully.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: "Employee updated successfully"
 *                 data:
 *                   type: object
 *                 admin_only:
 *                   type: boolean
 *                   example: true
 *       400:
 *         description: Invalid data provided.
 *       401:
 *         description: Unauthorized.
 *       403:
 *         description: Forbidden.
 *       404:
 *         description: Employee not found.
 *       409:
 *         description: Email already exists.
 */
router.put(
  "/:id",
  auth,
  authorize("admin"),
  validateUpdateEmployee,
  employeeController.updateEmployee
);

/**
 * @openapi
 * /api/employees/{id}:
 *   delete:
 *     summary: Delete an employee (Admin only)
 *     tags: [Employees]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Employee ID
 *     responses:
 *       200:
 *         description: Employee deleted successfully.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: "Employee deleted successfully"
 *                 admin_only:
 *                   type: boolean
 *                   example: true
 *       401:
 *         description: Unauthorized.
 *       403:
 *         description: Forbidden.
 *       404:
 *         description: Employee not found.
 */
router.delete(
  "/:id",
  auth,
  authorize("admin"),
  validateDeleteEmployee,
  employeeController.deleteEmployee
);

/**
 * @openapi
 * /api/employees/{id}/change-password:
 *   post:
 *     summary: Change employee password (Admin only)
 *     tags: [Employees]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Employee ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               newPassword: { type: string }
 *             required: [newPassword]
 *     responses:
 *       200:
 *         description: Password changed
 *       400:
 *         description: Invalid data
 *       404:
 *         description: Employee not found
 */
router.post(
  "/:id/change-password",
  auth,
  authorize("admin"),
  employeeController.changeEmployeePassword
);

/**
 * @openapi
 * /api/employees/{id}/details:
 *   get:
 *     summary: Get employee details by account_id (Admin only)
 *     tags: [Employees]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Employee account ID
 *     responses:
 *       200:
 *         description: Employee details retrieved successfully.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: "Employee details retrieved successfully"
 *                 data:
 *                   type: object
 *                 admin_only:
 *                   type: boolean
 *                   example: true
 *       403:
 *         description: Not employee.
 *       404:
 *         description: Employee not found.
 */
router.get(
  "/:id/details",
  auth,
  authorize("admin"),
  employeeController.getEmployeeDetailsById
);

module.exports = router;
