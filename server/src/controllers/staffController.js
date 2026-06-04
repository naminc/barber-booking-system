const staffService = require("../services/staffService");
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

const getImageUrl = (req, existingImage = null) => {
  if (req.file) {
    return `/uploads/${req.file.filename}`;
  }

  if (req.body.image !== undefined) {
    return req.body.image;
  }

  return existingImage;
};

exports.getAll = asyncHandler(async (req, res) => {
  const staff = await staffService.getAllStaff(getQueryOptions(req.query));

  if (staff?.pagination) {
    return apiResponse.paginated(
      res,
      staff.data,
      staff.pagination,
      "Lấy danh sách thợ thành công"
    );
  }

  return apiResponse.success(res, staff, "Lấy danh sách thợ thành công", 200, {
    staff,
  });
});

exports.getById = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const staff = await staffService.getStaffById(id);

  if (!staff) {
    return apiResponse.notFound(res, "Thợ không tồn tại");
  }

  return apiResponse.success(res, staff, "Lấy thông tin thợ thành công", 200, {
    staff,
  });
});

exports.getStats = asyncHandler(async (req, res) => {
  const stats = await staffService.getStaffStats();
  return apiResponse.success(res, stats, "Lấy thống kê thợ thành công", 200, {
    ...stats,
  });
});

exports.create = asyncHandler(async (req, res) => {
  const { name, specialization, phone, experience, status } = req.body;
  const imageUrl = getImageUrl(req);

  if (!name || !specialization || !phone) {
    return apiResponse.validationError(
      res,
      "Tất cả các trường đều là bắt buộc"
    );
  }

  const result = await staffService.createStaff({
    name,
    specialization,
    phone,
    experience,
    image: imageUrl,
    status: status || "active",
  });

  return apiResponse.created(res, result, "Thợ được tạo thành công");
});

exports.update = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { name, specialization, phone, experience, status } = req.body;
  const existingStaff = await staffService.getStaffById(id);

  if (!existingStaff) {
    return apiResponse.notFound(res, "Thợ không tồn tại");
  }

  if (!name || !specialization || !phone) {
    return apiResponse.validationError(
      res,
      "Tất cả các trường đều là bắt buộc"
    );
  }

  const result = await staffService.updateStaff(id, {
    name,
    specialization,
    phone,
    experience,
    image: getImageUrl(req, existingStaff.image),
    status,
  });

  return apiResponse.success(
    res,
    result,
    "Thợ được cập nhật thành công",
    200,
    { staff: result }
  );
});

exports.delete = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const existingStaff = await staffService.getStaffById(id);

  if (!existingStaff) {
    return apiResponse.notFound(res, "Thợ không tồn tại");
  }

  await staffService.deleteStaff(id);
  return apiResponse.deleted(res, "Thợ được xóa thành công");
});
