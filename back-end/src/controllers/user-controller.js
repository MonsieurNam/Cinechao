const userService = require("../services/user-service");

const getCurrentUser = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const user = await userService.getUserById(userId);
    res.status(200).json({
      success: true,
      data: user,
    });
  } catch (error) {
    next(error);
  }
};

const updateCurrentUser = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const updateData = req.body;
    const updatedUser = await userService.updateUser(userId, updateData);
    res.status(200).json({
      success: true,
      message: "Profile updated successfully.",
      data: updatedUser,
    });
  } catch (error) {
    next(error);
  }
};

const getCurrentUserInvoices = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { page = 1, limit = 10 } = req.query;
    const result = await userService.getUserInvoices(userId, { page, limit });
    res.status(200).json({
      success: true,
      data: result.data,
      pagination: result.pagination,
    });
  } catch (error) {
    next(error);
  }
};

const getCurrentUserPointHistory = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { page = 1, limit = 10 } = req.query;
    const result = await userService.getPointHistory(userId, { page, limit });
    res.status(200).json({
      success: true,
      data: result.data,
      pagination: result.pagination,
    });
  } catch (error) {
    next(error);
  }
};

const getMemberList = async (req, res, next) => {
  try {
    const { page, limit, username, email, status } = req.query;
    const filters = { username, email, status };
    const options = { page, limit };

    const result = await userService.getMembers(options, filters);

    res.status(200).json({
      success: true,
      data: result.data,
      pagination: result.pagination,
    });
  } catch (error) {
    next(error);
  }
};

const getEmployeeList = async (req, res, next) => {
  try {
    const { page, limit, username, email, status } = req.query;
    const filters = { username, email, status };
    const options = { page, limit };

    const result = await userService.getEmployees(options, filters);

    res.status(200).json({
      success: true,
      data: result.data,
      pagination: result.pagination,
    });
  } catch (error) {
    next(error);
  }
};

const createEmployeeAccount = async (req, res, next) => {
  try {
    const { username, password } = req.body;
    const account = await userService.createEmployeeAccount({
      username,
      password,
    });
    res.status(201).json({ success: true, data: account });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getCurrentUser,
  updateCurrentUser,
  getCurrentUserInvoices,
  getCurrentUserPointHistory,
  getMemberList,
  getEmployeeList,
  createEmployeeAccount,
};
