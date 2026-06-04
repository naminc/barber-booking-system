const Setting = require("../models/Setting");
const AppError = require("../utils/AppError");

exports.getSetting = async () => {
  const setting = await Setting.get();

  if (!setting) {
    throw new AppError("Không tìm thấy cấu hình", 404);
  }

  return setting;
};

exports.updateSetting = async (data) => {
  const { id, created_at, updated_at, ...updateData } = data;
  const updated = await Setting.update(updateData);

  if (!updated) {
    throw new AppError("Cập nhật thất bại", 400);
  }

  return await Setting.get();
};
