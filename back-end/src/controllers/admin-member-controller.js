const adminMemberService = require("../services/admin-member-service");

const getAllMembers = async (req, res, next) => {
  try {
    const data = await adminMemberService.getAllMembers();
    res.status(200).json({ success: true, data });
  } catch (error) {
    next(error);
  }
};

const getMemberDetails = async (req, res, next) => {
  try {
    const { accountId } = req.params;
    const data = await adminMemberService.getMemberDetails(accountId);
    res.status(200).json({ success: true, data });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAllMembers,
  getMemberDetails,
};
