const { Account, Role } = require("../models");
const bcrypt = require("bcryptjs");
const { v4: uuidv4 } = require("uuid");
const { Op } = require("sequelize");

const getAllEmployees = async () => {
  const employees = await Account.findAll({
    where: { role_id: { [Op.in]: [2, 3] } },
    attributes: [
      "account_id",
      "username",
      "email",
      "full_name",
      "phone_number",
      "created_at",
      "status",
    ],
    include: [
      { model: Role, as: "role", attributes: ["role_id", "role_name"] },
    ],
    order: [["created_at", "DESC"]],
  });
  return employees;
};

const createEmployee = async (data) => {
  // Kiểm tra username/email đã tồn tại
  const exists = await Account.findOne({
    where: { [Op.or]: [{ username: data.username }, { email: data.email }] },
  });
  if (exists) throw new Error("Username hoặc email đã tồn tại");
  const hashedPassword = await bcrypt.hash(data.password, 10);
  const accountId = uuidv4();
  const employee = await Account.create({
    account_id: accountId,
    username: data.username,
    password_hash: hashedPassword,
    email: data.email,
    full_name: data.full_name,
    phone_number: data.phone_number || null,
    address_detail: data.address_detail || null,
    role_id: data.role_id || 2,
    status: data.status || 1,
  });
  return employee;
};

const changeEmployeePassword = async (accountId, newPassword) => {
  const employee = await Account.findByPk(accountId);
  if (!employee) throw new Error("Employee not found");
  employee.password_hash = await bcrypt.hash(newPassword, 10);
  await employee.save();
  return true;
};

module.exports = {
  getAllEmployees,
  createEmployee,
  changeEmployeePassword,
};
