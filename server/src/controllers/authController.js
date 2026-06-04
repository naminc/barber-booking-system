const authService = require("../services/authService");
const apiResponse = require("../utils/apiResponse");
const asyncHandler = require("../utils/asyncHandler");

exports.register = asyncHandler(async (req, res) => {
  const result = await authService.register(req.body);

  return apiResponse.success(res, result, "Đăng ký thành công", 201, {
    user: result.user,
    token: result.token,
  });
});

exports.login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return apiResponse.validationError(
      res,
      "Email và mật khẩu không được để trống"
    );
  }

  const result = await authService.login(email, password);

  return apiResponse.success(res, result, "Đăng nhập thành công", 200, {
    user: result.user,
    token: result.token,
  });
});

exports.forgotPassword = asyncHandler(async (req, res) => {
  const { email } = req.body;
  const result = await authService.forgotPassword(email);

  return apiResponse.success(res, result, result.message);
});

exports.resetPassword = asyncHandler(async (req, res) => {
  const { token, password } = req.body;
  const result = await authService.resetPassword(token, password);

  return apiResponse.success(res, result, result.message);
});
