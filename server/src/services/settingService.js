// services/settingService.js
const Setting = require("../models/Setting");

exports.getSetting = async () => {
  const setting = await Setting.get();
  if (!setting) throw new Error("Không tìm thấy cấu hình");
  return setting;
};

exports.updateSetting = async (data) => {
  const { id, created_at, updated_at, ...updateData } = data;

  const updated = await Setting.update(updateData);
  if (!updated) throw new Error("Cập nhật thất bại");
  return await Setting.get();
};
