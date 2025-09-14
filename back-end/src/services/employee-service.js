const { Account, Role } = require("../models");
const bcrypt = require("bcryptjs");
const { v4: uuidv4 } = require("uuid");
const {
  formatVNDateTimeForClient,
  formatVNDateTimeForClientStrict,
  formatVNDateTimeForClientStrictUTCtoVN,
} = require("../utils/vnDateTime-v02");

/**
 * Lấy danh sách tất cả nhân viên
 */
const getAllEmployees = async (queryOptions = {}) => {
  const page = parseInt(queryOptions.page, 10) || 1;
  const limit = parseInt(queryOptions.limit, 10) || 10;
  const offset = (page - 1) * limit;

  const { count, rows } = await Account.findAndCountAll({
    where: {
      role_id: 2, // Chỉ lấy employee
    },
    include: [
      {
        model: Role,
        as: "role",
        attributes: ["role_id", "role_name"],
      },
    ],
    limit,
    offset,
    order: [["created_at", "DESC"]],
    attributes: {
      exclude: ["password_hash"],
    },
  });

  // Format lại trường created_at cho từng employee và thêm status_text
  const employees = rows.map((emp) => {
    const empObj = emp.toJSON ? emp.toJSON() : emp;
    return {
      ...empObj,
      created_at: formatVNDateTimeForClient(empObj.created_at),
      status_text: empObj.status === 1 ? "active" : "inactive",
    };
  });

  return {
    totalItems: count,
    totalPages: Math.ceil(count / limit),
    currentPage: page,
    employees,
  };
};

/**
 * Lấy tất cả nhân viên (không phân trang)
 */
const getAllEmployeesWithoutPagination = async () => {
  const employees = await Account.findAll({
    where: {
      role_id: 2, // Chỉ lấy employee
    },
    include: [
      {
        model: Role,
        as: "role",
        attributes: ["role_id", "role_name"],
      },
    ],
    order: [["created_at", "DESC"]],
    attributes: {
      exclude: ["password_hash"],
    },
  });

  // Format lại trường created_at cho từng employee và thêm status_text
  return employees.map((emp) => {
    const empObj = emp.toJSON ? emp.toJSON() : emp;
    return {
      ...empObj,
      created_at: formatVNDateTimeForClient(empObj.created_at),
      status_text: empObj.status === 1 ? "active" : "inactive",
    };
  });
};

/**
 * Lấy chi tiết nhân viên theo ID
 */
const getEmployeeById = async (employeeId) => {
  const employee = await Account.findOne({
    where: {
      account_id: employeeId,
      role_id: 2, // Chỉ lấy employee
    },
    include: [
      {
        model: Role,
        as: "role",
        attributes: ["role_id", "role_name"],
      },
    ],
    attributes: {
      exclude: ["password_hash"],
    },
  });

  if (!employee) return null;
  const empObj = employee.toJSON ? employee.toJSON() : employee;
  return {
    ...empObj,
    created_at: formatVNDateTimeForClient(empObj.created_at),
    status_text: empObj.status === 1 ? "active" : "inactive",
  };
};

/**
 * Tạo nhân viên mới
 */
const createEmployee = async (employeeData) => {
  // Hash password
  const saltRounds = 10;
  const hashedPassword = await bcrypt.hash(employeeData.password, saltRounds);

  // Generate UUID for account_id
  const accountId = uuidv4();

  const newEmployee = await Account.create({
    account_id: accountId,
    username: employeeData.username,
    password_hash: hashedPassword,
    email: employeeData.email,
    full_name: employeeData.full_name,
    phone_number: employeeData.phone_number || null,
    address_detail: employeeData.address_detail || null,
    role_id: 2, // Default to employee role
    status: 1,
  });

  // Return employee without password
  const employeeWithoutPassword = await Account.findByPk(
    newEmployee.account_id,
    {
      include: [
        {
          model: Role,
          as: "role",
          attributes: ["role_id", "role_name"],
        },
      ],
      attributes: {
        exclude: ["password_hash"],
      },
    }
  );

  if (!employeeWithoutPassword) return null;
  const empObj = employeeWithoutPassword.toJSON
    ? employeeWithoutPassword.toJSON()
    : employeeWithoutPassword;
  return {
    ...empObj,
    created_at: formatVNDateTimeForClient(empObj.created_at),
    status_text: empObj.status === 1 ? "active" : "inactive",
  };
};

/**
 * Cập nhật thông tin nhân viên
 */
const updateEmployee = async (employeeId, updateData) => {
  const employee = await Account.findOne({
    where: {
      account_id: employeeId,
      role_id: 2, // Chỉ lấy employee
    },
  });

  if (!employee) return null;

  // If password is being updated, hash it
  if (updateData.password) {
    const saltRounds = 10;
    updateData.password_hash = await bcrypt.hash(
      updateData.password,
      saltRounds
    );
    delete updateData.password;
  }

  await employee.update(updateData);

  // Return updated employee without password
  const updatedEmployee = await Account.findByPk(employeeId, {
    include: [
      {
        model: Role,
        as: "role",
        attributes: ["role_id", "role_name"],
      },
    ],
    attributes: {
      exclude: ["password_hash"],
    },
  });

  if (!updatedEmployee) return null;
  const empObj = updatedEmployee.toJSON
    ? updatedEmployee.toJSON()
    : updatedEmployee;
  return {
    ...empObj,
    created_at: formatVNDateTimeForClient(empObj.created_at),
    status_text: empObj.status === 1 ? "active" : "inactive",
  };
};

/**
 * Xóa nhân viên (soft delete - thay đổi status từ 1 thành 0)
 */
const deleteEmployee = async (employeeId) => {
  const employee = await Account.findOne({
    where: {
      account_id: employeeId,
      role_id: 2, // Chỉ lấy employee
    },
  });

  if (!employee) return false;

  // Soft delete - thay đổi status từ 1 thành 0
  await employee.update({ status: 0 });
  console.log("[DEBUG] Soft deleted employee ID:", employeeId);
  return true;
};

/**
 * Lấy tất cả roles
 */
const getAllRoles = async () => {
  return await Role.findAll({
    order: [["role_id", "ASC"]],
  });
};

/**
 * Kiểm tra username đã tồn tại chưa
 */
const checkUsernameExists = async (username, excludeId = null) => {
  const whereClause = { username };
  if (excludeId) {
    whereClause.account_id = { [require("sequelize").Op.ne]: excludeId };
  }

  const existingAccount = await Account.findOne({ where: whereClause });
  return !!existingAccount;
};

/**
 * Kiểm tra email đã tồn tại chưa
 */
const checkEmailExists = async (email, excludeId = null) => {
  const whereClause = { email };
  if (excludeId) {
    whereClause.account_id = { [require("sequelize").Op.ne]: excludeId };
  }

  const existingAccount = await Account.findOne({ where: whereClause });
  return !!existingAccount;
};

/**
 * Lấy chi tiết employee theo account_id (không lọc status, chỉ kiểm tra role_id)
 */
const getEmployeeDetailsById = async (employeeId) => {
  const employee = await Account.findOne({
    where: {
      account_id: employeeId,
    },
    include: [
      {
        model: Role,
        as: "role",
        attributes: ["role_id", "role_name"],
      },
    ],
    attributes: {
      exclude: ["password_hash"],
    },
  });
  if (!employee) return null;
  const empObj = employee.toJSON ? employee.toJSON() : employee;
  return {
    ...empObj,
    created_at: formatVNDateTimeForClient(empObj.created_at),
    status_text: empObj.status === 1 ? "active" : "inactive",
  };
};

module.exports = {
  getAllEmployees,
  getAllEmployeesWithoutPagination,
  getEmployeeById,
  createEmployee,
  updateEmployee,
  deleteEmployee,
  getAllRoles,
  checkUsernameExists,
  checkEmailExists,
  getEmployeeDetailsById,
};
