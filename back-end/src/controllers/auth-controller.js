const authService = require("../services/auth-service");

const catchAsync = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

const register = catchAsync(async (req, res) => {
  const data = await authService.register(req.body);
  res.status(201).json({ success: true, data });
});

const login = catchAsync(async (req, res) => {
  const { username, password } = req.body;
  const data = await authService.login(username, password);
  res.status(200).json({ success: true, data });
});

const refreshToken = catchAsync(async (req, res) => {
  const { refreshToken } = req.body;
  const data = await authService.refreshToken(refreshToken);
  res.status(200).json({ success: true, data });
});

const logout = catchAsync(async (req, res) => {
  // Assuming logout might be async in the future for blacklist etc.
  await authService.logout();
  res.status(200).json({ success: true, message: "Logged out successfully." });
});

const forgotPassword = catchAsync(async (req, res) => {
  const { email } = req.body;
  await authService.forgotPassword(email);
  res.status(200).json({ success: true, message: "OTP sent to your email." });
});

const resetPassword = catchAsync(async (req, res) => {
  const { email, otp, newPassword } = req.body;
  await authService.resetPassword(email, otp, newPassword);
  res
    .status(200)
    .json({ success: true, message: "Password reset successfully." });
});

const changePassword = catchAsync(async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  await authService.changePassword(req.user.id, currentPassword, newPassword);
  res
    .status(200)
    .json({ success: true, message: "Password changed successfully." });
});

const loginWithGoogle = catchAsync(async (req, res) => {
  const { idToken } = req.body;
  const data = await authService.loginWithGoogle(idToken);
  res.status(200).json({ success: true, data });
});


module.exports = {
  register,
  login,
  refreshToken,
  logout,
  forgotPassword,
  resetPassword,
  changePassword,
  loginWithGoogle,
};
