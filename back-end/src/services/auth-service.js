const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { v4: uuidv4 } = require("uuid");
const nodemailer = require("nodemailer");
const { Account, Role } = require("../models");
const { ApiError } = require("../utils/ApiError");
const { OAuth2Client } = require("google-auth-library");
require("dotenv").config();

// Khởi tạo Google Client
const client = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASSWORD,
  },
  tls: {
    rejectUnauthorized: false,
  },
});

const otpStorage = new Map();

const generateTokens = (user) => {
  const payload = {
    id: user.account_id,
    username: user.username,
    role: user.role?.role_name,
  };
  const accessToken = jwt.sign(payload, process.env.JWT_SECRET, {
    expiresIn: "24h",
  });
  const refreshToken = jwt.sign(payload, process.env.JWT_SECRET, {
    expiresIn: "7d",
  });
  return { accessToken, refreshToken };
};

const login = async (username, password) => {
  const user = await Account.findOne({
    where: { username },
    include: [{ model: Role, as: "role" }],
  });
  if (!user || !(await bcrypt.compare(password, user.password_hash))) {
    throw new ApiError(401, "Invalid username or password.");
  }
  if (user.status === 0) {
    throw new ApiError(401, "Account has been locked.");
  }
  const { accessToken, refreshToken } = generateTokens(user);
  const { password_hash, ...userInfo } = user.get({ plain: true });
  return { user: userInfo, accessToken, refreshToken };
};

const register = async (userData) => {
  const existingUser = await Account.findOne({
    where: { username: userData.username },
  });
  if (existingUser) throw new ApiError(400, "Username already exists.");
  const existingEmail = await Account.findOne({
    where: { email: userData.email },
  });
  if (existingEmail) throw new ApiError(400, "Email already exists.");

  const password_hash = await bcrypt.hash(userData.password, 12);
  const memberRole = await Role.findOne({ where: { role_name: "Member" } });
  if (!memberRole) throw new ApiError(500, "Member role not found.");

  const newAccount = await Account.create({
    account_id: uuidv4(),
    username: userData.username,
    password_hash,
    email: userData.email,
    full_name: userData.fullName,
    phone_number: userData.phoneNumber,
    address_detail: userData.address,
    role_id: memberRole.role_id,
    status: 1,
  });
  const { password_hash: _, ...userInfo } = newAccount.get({ plain: true });
  return { user: userInfo };
};

const refreshToken = async (token) => {
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await Account.findByPk(decoded.id, {
      include: [{ model: Role, as: "role" }],
    });
    if (!user) throw new ApiError(401, "User not found.");
    if (user.status === 0) throw new ApiError(401, "Account locked.");
    return generateTokens(user);
  } catch (error) {
    throw new ApiError(401, "Invalid or expired refresh token.");
  }
};

const logout = async () => ({ message: "Logged out successfully" });

const sendOTPEmail = async (email, otp) => {
  // Email sending logic from before
  const mailOptions = {
    from: process.env.EMAIL_USER,
    to: email,
    subject: "🔐 Password Reset OTP - CineChao",
    html: `
      <!DOCTYPE html>
      <html lang="en">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Password Reset OTP</title>
        <style>
          * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
          }
          
          body {
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            line-height: 1.6;
            color: #333;
            background-color: #f8f9fa;
          }
          
          .container {
            max-width: 500px;
            margin: 0 auto;
            background-color: #ffffff;
            border-radius: 16px;
            overflow: hidden;
            box-shadow: 0 10px 30px rgba(0, 0, 0, 0.1);
          }
          
          .header {
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
            padding: 40px 30px;
            text-align: center;
          }
          
          .logo {
            font-size: 28px;
            font-weight: bold;
            margin-bottom: 10px;
          }
          
          .subtitle {
            font-size: 16px;
            opacity: 0.9;
          }
          
          .content {
            padding: 40px 30px;
            text-align: center;
          }
          
          .otp-container {
            background: linear-gradient(135deg, #fef3c7 0%, #fde68a 100%);
            border: 2px solid #f59e0b;
            border-radius: 16px;
            padding: 30px;
            margin: 30px 0;
            box-shadow: 0 4px 15px rgba(245, 158, 11, 0.2);
          }
          
          .otp-title {
            font-size: 18px;
            font-weight: bold;
            color: #92400e;
            margin-bottom: 20px;
          }
          
          .otp-code {
            font-size: 32px;
            font-weight: bold;
            color: #92400e;
            letter-spacing: 8px;
            background: white;
            padding: 15px 25px;
            border-radius: 12px;
            border: 2px dashed #f59e0b;
            display: inline-block;
            margin: 10px 0;
            box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
          }
          
          .otp-info {
            font-size: 14px;
            color: #92400e;
            margin-top: 15px;
            opacity: 0.8;
          }
          
          .warning-box {
            background: linear-gradient(135deg, #fef2f2 0%, #fee2e2 100%);
            border: 1px solid #fecaca;
            border-radius: 12px;
            padding: 20px;
            margin: 30px 0;
          }
          
          .warning-title {
            font-size: 16px;
            font-weight: bold;
            color: #dc2626;
            margin-bottom: 10px;
            display: flex;
            align-items: center;
            gap: 8px;
          }
          
          .warning-list {
            list-style: none;
            text-align: left;
          }
          
          .warning-list li {
            padding: 5px 0;
            color: #dc2626;
            position: relative;
            padding-left: 20px;
            font-size: 14px;
          }
          
          .warning-list li::before {
            content: '⚠️';
            position: absolute;
            left: 0;
          }
          
          .footer {
            background: #f8f9fa;
            padding: 30px;
            text-align: center;
            border-top: 1px solid #e5e7eb;
          }
          
          .footer-text {
            color: #6b7280;
            font-size: 14px;
            margin-bottom: 10px;
          }
          
          .contact-info {
            color: #9ca3af;
            font-size: 12px;
          }
          
          .expiry-notice {
            background: linear-gradient(135deg, #dbeafe 0%, #bfdbfe 100%);
            border: 1px solid #93c5fd;
            border-radius: 12px;
            padding: 15px;
            margin: 20px 0;
            color: #1e40af;
            font-size: 14px;
            font-weight: 500;
          }
          
          @media (max-width: 600px) {
            .container {
              margin: 10px;
              border-radius: 12px;
            }
            
            .header {
              padding: 30px 20px;
            }
            
            .content {
              padding: 30px 20px;
            }
            
            .otp-code {
              font-size: 24px;
              letter-spacing: 4px;
              padding: 12px 20px;
            }
          }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <div class="logo">🎬 CineChao</div>
            <div class="subtitle">Password Reset Request</div>
          </div>
          
          <div class="content">
            <div class="otp-container">
              <div class="otp-title">Your Verification Code</div>
              <div class="otp-code">${otp}</div>
              <div class="otp-info">
                Enter this code to reset your password
              </div>
            </div>
            
            <div class="expiry-notice">
              ⏰ This code will expire in 5 minutes for security reasons
            </div>
            
            <div class="warning-box">
              <div class="warning-title">
                🔒 Security Notice
              </div>
              <ul class="warning-list">
                <li>Never share this code with anyone</li>
                <li>CineChao staff will never ask for this code</li>
                <li>If you didn't request this, ignore this email</li>
                <li>For security, this code expires in 5 minutes</li>
              </ul>
            </div>
          </div>
          
          <div class="footer">
            <div class="footer-text">
              Need help? Contact our support team
            </div>
            <div class="contact-info">
              Email: support@cinechao.com | Hotline: 1900-xxxx
            </div>
          </div>
        </div>
      </body>
      </html>
    `,
  };
  try {
    await transporter.sendMail(mailOptions);
  } catch (error) {
    console.error("Email sending failed:", error);
    throw new ApiError(500, "Failed to send OTP email.");
  }
};

const forgotPassword = async (email) => {
  const user = await Account.findOne({ where: { email } });
  if (!user) throw new ApiError(404, "Email not found.");
  const otp = Math.floor(100000 + Math.random() * 900000).toString();
  otpStorage.set(email, { otp, expiry: Date.now() + 5 * 60 * 1000 });
  await sendOTPEmail(email, otp);
  return { message: "OTP sent to your email." };
};

const resetPassword = async (email, otp, newPassword) => {
  const stored = otpStorage.get(email);
  if (!stored || stored.otp !== otp || Date.now() > stored.expiry) {
    throw new ApiError(400, "Invalid or expired OTP.");
  }
  const user = await Account.findOne({ where: { email } });
  user.password_hash = await bcrypt.hash(newPassword, 12);
  await user.save();
  otpStorage.delete(email);
  return { message: "Password reset successfully." };
};

const changePassword = async (userId, currentPassword, newPassword) => {
  const user = await Account.findByPk(userId);
  if (!user || !(await bcrypt.compare(currentPassword, user.password_hash))) {
    throw new ApiError(400, "Incorrect current password.");
  }
  user.password_hash = await bcrypt.hash(newPassword, 12);
  await user.save();
};

/**
 * [MỚI] Xử lý đăng nhập bằng Google
 * @param {string} idToken - Token nhận được từ frontend
 * @returns {Promise<object>}
 */
const loginWithGoogle = async (idToken) => {
  // 1. Xác thực idToken với Google
  const ticket = await client.verifyIdToken({
    idToken,
    audience: process.env.GOOGLE_CLIENT_ID,
  });
  const payload = ticket.getPayload();

  const { email, name, picture } = payload;

  if (!email) {
    throw new ApiError(400, "Không thể lấy thông tin email từ Google.");
  }

  // 2. Tìm người dùng trong DB bằng email
  let user = await Account.findOne({
    where: { email },
    include: [{ model: Role, as: "role" }],
  });

  // 3. Nếu người dùng không tồn tại, tạo mới
  if (!user) {
    const memberRole = await Role.findOne({ where: { role_name: "Member" } });
    if (!memberRole) throw new ApiError(500, "Member role not found.");

    // Tạo một username duy nhất từ email và một chuỗi ngẫu nhiên
    const username =
      email.split("@")[0] + "_" + Math.random().toString(36).substring(2, 8);

    // Tạo mật khẩu ngẫu nhiên (người dùng sẽ không bao giờ dùng đến nó)
    const randomPassword = uuidv4();
    const password_hash = await bcrypt.hash(randomPassword, 12);

    user = await Account.create({
      account_id: uuidv4(),
      username,
      password_hash,
      email,
      full_name: name,
      // Có thể lưu `picture` vào cột avatar nếu bạn có
      role_id: memberRole.role_id,
      status: 1,
    });

    // Lấy lại thông tin user cùng với role
    user = await Account.findByPk(user.account_id, {
      include: [{ model: Role, as: "role" }],
    });
  }

  if (user.status === 0) {
    throw new ApiError(401, "Tài khoản đã bị khóa.");
  }

  // 4. Tạo và trả về tokens
  const { accessToken, refreshToken } = generateTokens(user);
  const { password_hash, ...userInfo } = user.get({ plain: true });

  return { user: userInfo, accessToken, refreshToken };
};

module.exports = {
  register,
  login,
  refreshToken,
  logout,
  sendOTPEmail,
  resetPassword,
  forgotPassword,
  changePassword,
  loginWithGoogle,
};
