const userService = require("../services/userService");
const apiResponse = require("../utils/apiResponse");
const asyncHandler = require("../utils/asyncHandler");

const getQueryOptions = (query) => {
  const { page, limit, sort, search } = query;
  const filter = {};

  Object.keys(query).forEach((key) => {
    if (key.startsWith("filter[") && key.endsWith("]")) {
      filter[key.slice(7, -1)] = query[key];
    }
  });

  const hasParams =
    page || limit || sort || search || Object.keys(filter).length > 0;

  return hasParams
    ? {
        page,
        limit,
        sort,
        search,
        filter,
      }
    : null;
};

exports.getAll = asyncHandler(async (req, res) => {
  const users = await userService.getAllUsers(getQueryOptions(req.query));

  if (users?.pagination) {
    return apiResponse.paginated(
      res,
      users.data,
      users.pagination,
      "Lấy danh sách người dùng thành công"
    );
  }

  return apiResponse.success(res, users, "Lấy danh sách người dùng thành công", 200, {
    users,
  });
});

exports.create = asyncHandler(async (req, res) => {
  const { name, email, password, phone, role, status } = req.body;
  const newUser = await userService.createUser({
    name,
    email,
    password,
    phone: phone || null,
    role,
    status: status || "active",
  });

  return apiResponse.success(res, newUser, "Tạo tài khoản thành công", 201, {
    user: newUser,
  });
});

exports.delete = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const result = await userService.deleteUser(id);

  return apiResponse.success(res, result, result.message);
});

exports.getProfile = asyncHandler(async (req, res) => {
  const user = await userService.getProfile(req.user.id);

  return apiResponse.success(
    res,
    user,
    "Lấy thông tin tài khoản thành công",
    200,
    { user }
  );
});

exports.update = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const data = req.body;

  if (req.user.id !== parseInt(id) && req.user.role !== "admin") {
    return apiResponse.forbidden(
      res,
      "Bạn không có quyền cập nhật thông tin này"
    );
  }

  if (req.user.role !== "admin" && data.role) {
    delete data.role;
  }

  const updatedUser = await userService.updateProfile(id, data);
  return apiResponse.success(
    res,
    updatedUser,
    "Cập nhật tài khoản thành công",
    200,
    { user: updatedUser }
  );
});
