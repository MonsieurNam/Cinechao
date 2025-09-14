const employeeService = require("../services/employee-service");
const adminEmployeeService = require("../services/admin-employee-service");

/**
 * Lấy danh sách tất cả nhân viên
 */
const getAllEmployees = async (req, res, next) => {
  try {
    const result = await employeeService.getAllEmployees(req.query);
    res.status(200).json({
      success: true,
      message: "Employee list retrieved successfully",
      data: result.employees,
      pagination: {
        totalItems: result.totalItems,
        totalPages: result.totalPages,
        currentPage: result.currentPage,
      },
      admin_only: true,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Thêm nhân viên mới
 */
const createEmployee = async (req, res, next) => {
  try {
    // Kiểm tra username/email đã tồn tại
    if (await employeeService.checkUsernameExists(req.body.username)) {
      return res.status(409).json({
        success: false,
        error: { message: "Username already exists" },
      });
    }
    if (await employeeService.checkEmailExists(req.body.email)) {
      return res.status(409).json({
        success: false,
        error: { message: "Email already exists" },
      });
    }
    const newEmployee = await employeeService.createEmployee(req.body);
    res.status(201).json({
      success: true,
      message: "Employee created successfully",
      data: newEmployee,
      admin_only: true,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Sửa thông tin nhân viên
 */
const updateEmployee = async (req, res, next) => {
  try {
    const { id } = req.params;
    // Kiểm tra username/email nếu có thay đổi
    if (
      req.body.username &&
      (await employeeService.checkUsernameExists(req.body.username, id))
    ) {
      return res.status(409).json({
        success: false,
        error: { message: "Username đã tồn tại" },
      });
    }
    if (
      req.body.email &&
      (await employeeService.checkEmailExists(req.body.email, id))
    ) {
      return res.status(409).json({
        success: false,
        error: { message: "Email đã tồn tại" },
      });
    }
    const updatedEmployee = await employeeService.updateEmployee(id, req.body);
    if (!updatedEmployee) {
      return res.status(404).json({
        success: false,
        error: { message: `Không tìm thấy nhân viên với ID ${id}` },
      });
    }
    res.status(200).json({
      success: true,
      message: "Employee updated successfully",
      data: updatedEmployee,
      admin_only: true,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Xóa nhân viên
 */
const deleteEmployee = async (req, res, next) => {
  try {
    const { id } = req.params;
    const wasDeleted = await employeeService.deleteEmployee(id);
    if (!wasDeleted) {
      return res.status(404).json({
        success: false,
        error: { message: `Employee not found with ID ${id}` },
      });
    }
    res.status(200).json({
      success: true,
      message: "Employee deleted successfully",
      admin_only: true,
    });
  } catch (error) {
    next(error);
  }
};

const changeEmployeePassword = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { newPassword } = req.body;
    if (!newPassword)
      return res
        .status(400)
        .json({ success: false, message: "newPassword is required" });
    await adminEmployeeService.changeEmployeePassword(id, newPassword);
    res.status(200).json({ success: true });
  } catch (error) {
    next(error);
  }
};

/**
 * Lấy thông tin chi tiết của một employee theo account_id
 * Chỉ cho phép lấy nếu account là employee (role_id = 2)
 */
const getEmployeeDetailsById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const employee =
      await require("../services/employee-service").getEmployeeDetailsById(id);
    if (!employee) {
      return res.status(404).json({
        success: false,
        message: "Employee not found",
      });
    }
    if (employee.role_id !== 2) {
      return res.status(403).json({
        success: false,
        message: "Not employee",
      });
    }
    res.status(200).json({
      success: true,
      message: "Employee details retrieved successfully",
      data: employee,
      admin_only: true,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAllEmployees,
  createEmployee,
  updateEmployee,
  deleteEmployee,
  changeEmployeePassword,
  getEmployeeDetailsById,
};
