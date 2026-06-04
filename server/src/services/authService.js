const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const PasswordReset = require("../models/PasswordReset");
const emailService = require("../services/emailService");
const AppError = require("../utils/AppError");

const passwordResetMessage =
  "Nếu email tồn tại, chúng tôi đã gửi liên kết đặt lại mật khẩu.";

exports.register = async (data) => {
  const { name, email, password, role } = data;
  const existingUser = await User.findByEmail(email);

  if (existingUser) {
    throw new AppError("Email đã được đăng ký", 409);
  }

  const hashedPassword = await bcrypt.hash(password, 10);
  const newUser = await User.create({
    name,
    email,
    password: hashedPassword,
    role: role || "user",
    status: "active",
  });

  const token = jwt.sign(
    {
      id: newUser.id,
      name: newUser.name,
      email: newUser.email,
      role: newUser.role,
    },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES || "7d" }
  );

  return { user: newUser, token };
};

exports.login = async (email, password) => {
  const user = await User.findByEmail(email);

  if (!user) {
    throw new AppError("Tài khoản không tồn tại", 404);
  }

  const valid = await bcrypt.compare(password, user.password);
  if (!valid) {
    throw new AppError("Mật khẩu không chính xác", 400);
  }

  if (user.status === "inactive") {
    throw new AppError(
      "Tài khoản của bạn đã bị khóa. Vui lòng liên hệ quản trị viên",
      403
    );
  }

  delete user.password;

  const token = jwt.sign(
    { id: user.id, name: user.name, email: user.email, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES || "7d" }
  );

  return { user, token };
};

exports.forgotPassword = async (email) => {
  const user = await User.findByEmail(email);

  if (!user || user.status === "inactive") {
    return { message: passwordResetMessage };
  }

  const resetToken = await PasswordReset.createToken(user.id);

  try {
    await emailService.sendPasswordResetEmail(user.email, resetToken, user.name);
  } catch (emailError) {
    await PasswordReset.deleteToken(resetToken);
    throw emailError;
  }

  return { message: passwordResetMessage };
};

exports.resetPassword = async (token, newPassword) => {
  const resetRecord = await PasswordReset.findByToken(token);

  if (!resetRecord) {
    throw new AppError("Token không hợp lệ hoặc đã hết hạn", 400);
  }

  const user = await User.findById(resetRecord.user_id);
  if (!user) {
    throw new AppError("Người dùng không tồn tại", 404);
  }

  const hashedPassword = await bcrypt.hash(newPassword, 10);
  await User.update(resetRecord.user_id, { password: hashedPassword });
  await PasswordReset.deleteToken(token);

  return { message: "Đặt lại mật khẩu thành công" };
};
