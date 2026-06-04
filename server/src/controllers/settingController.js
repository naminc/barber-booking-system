const settingService = require("../services/settingService");
const apiResponse = require("../utils/apiResponse");
const asyncHandler = require("../utils/asyncHandler");

exports.getSetting = asyncHandler(async (req, res) => {
  const data = await settingService.getSetting();
  return apiResponse.success(res, data, "Lấy cấu hình thành công");
});

exports.updateSetting = asyncHandler(async (req, res) => {
  const updated = await settingService.updateSetting(req.body);
  return apiResponse.updated(
    res,
    updated,
    "Cập nhật thông tin cấu hình thành công"
  );
});
