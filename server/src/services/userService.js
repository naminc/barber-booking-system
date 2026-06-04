const User = require("../models/User");
const bcrypt = require("bcrypt");
const AppError = require("../utils/AppError");

exports.getAllUsers = async (options) => {
  if (options) {
    return await User.getAll(options);
  }

  return await User.getAllSimple();
};

exports.createUser = async (data) => {
  const existingUserByEmail = await User.findByEmail(data.email);
  if (existingUserByEmail) {
    throw new AppError("Email đã được sử dụng", 409);
  }

  if (data.phone) {
    const existingUserByPhone = await User.findByPhone(data.phone);
    if (existingUserByPhone) {
      throw new AppError("Số điện thoại đã được sử dụng", 409);
    }
  }

  const hashedPassword = await bcrypt.hash(data.password, 10);
  const userData = { ...data, password: hashedPassword };
  return await User.create(userData);
};

exports.deleteUser = async (id) => {
  const affected = await User.delete(id);

  if (affected === 0) {
    throw new AppError("Tài khoản không tồn tại", 404);
  }

  return { message: "Xóa tài khoản thành công" };
};

exports.getProfile = async (userId) => {
  const user = await User.findById(userId);

  if (!user) {
    throw new AppError("Tài khoản không tồn tại", 404);
  }

  return user;
};

exports.updateProfile = async (id, data) => {
  const user = await User.findById(id);

  if (!user) {
    throw new AppError("Tài khoản không tồn tại", 404);
  }

  if (data.email && data.email !== user.email) {
    const existingUser = await User.findByEmail(data.email);
    if (existingUser && existingUser.id !== parseInt(id)) {
      throw new AppError("Email đã được sử dụng", 409);
    }
  }

  if (data.phone !== undefined && data.phone !== user.phone) {
    if (data.phone) {
      const existingUserByPhone = await User.findByPhone(data.phone);
      if (existingUserByPhone && existingUserByPhone.id !== parseInt(id)) {
        throw new AppError("Số điện thoại đã được sử dụng", 409);
      }
    }
  }

  const updateData = {};
  if (data.name) updateData.name = data.name;
  if (data.email) updateData.email = data.email;
  if (data.phone !== undefined) updateData.phone = data.phone || null;
  if (data.role) updateData.role = data.role;
  if (data.status) updateData.status = data.status;

  if (data.password && data.password.trim() !== "") {
    updateData.password = await bcrypt.hash(data.password, 10);
  }

  return await User.update(id, updateData);
};
