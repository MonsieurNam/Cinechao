const adminEmployeeService = require("../services/admin-employee-service");

const getAllEmployees = async (req, res, next) => {
  try {
    const data = await adminEmployeeService.getAllEmployees();
    res.status(200).json({ success: true, data });
  } catch (error) {
    next(error);
  }
};

const createEmployee = async (req, res, next) => {
  try {
    const employee = await adminEmployeeService.createEmployee(req.body);
    res.status(201).json({ success: true, data: employee });
  } catch (error) {
    next(error);
  }
};

const changeEmployeePassword = async (req, res, next) => {
  try {
    const { accountId } = req.params;
    const { newPassword } = req.body;
    if (!newPassword)
      return res
        .status(400)
        .json({ success: false, message: "newPassword is required" });
    await adminEmployeeService.changeEmployeePassword(accountId, newPassword);
    res.status(200).json({ success: true });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAllEmployees,
  createEmployee,
  changeEmployeePassword,
};
