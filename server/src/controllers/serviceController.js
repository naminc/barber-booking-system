const serviceService = require("../services/serviceService");
const apiResponse = require("../utils/apiResponse");
const asyncHandler = require("../utils/asyncHandler");

const getQueryOptions = (query) => {
  const { page = 1, limit = 10, sort = "id:desc", search = "" } = query;
  const filter = {};

  Object.keys(query).forEach((key) => {
    const match = key.match(/^filter\[(.+)\]$/);
    if (match) {
      filter[match[1]] = query[key];
    }
  });

  return {
    page: parseInt(page, 10),
    limit: parseInt(limit, 10),
    sort,
    search,
    filter,
  };
};

exports.getAll = asyncHandler(async (req, res) => {
  const result = await serviceService.getAllService(getQueryOptions(req.query));

  if (result?.pagination) {
    return apiResponse.paginated(
      res,
      result.data,
      result.pagination,
      "Lấy danh sách dịch vụ thành công"
    );
  }

  return apiResponse.success(res, result, "Lấy danh sách dịch vụ thành công");
});

exports.getById = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const service = await serviceService.getServiceById(id);

  if (!service) {
    return apiResponse.notFound(res, "Dịch vụ không tồn tại");
  }

  return apiResponse.success(
    res,
    service,
    "Lấy thông tin dịch vụ thành công"
  );
});

exports.create = asyncHandler(async (req, res) => {
  const { name, description, price, duration, image, status } = req.body;

  if (!name || !description || !price || !duration || !image || !status) {
    return apiResponse.validationError(
      res,
      "Tất cả các trường đều là bắt buộc"
    );
  }

  const result = await serviceService.createService({
    name,
    description,
    price,
    duration,
    image,
    status,
  });

  return apiResponse.created(res, result, "Dịch vụ được tạo thành công");
});

exports.update = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { name, description, price, duration, image, status } = req.body;
  const service = await serviceService.getServiceById(id);

  if (!service) {
    return apiResponse.notFound(res, "Dịch vụ không tồn tại");
  }

  const result = await serviceService.updateService(id, {
    name,
    description,
    price,
    duration,
    image,
    status,
  });

  return apiResponse.success(
    res,
    result,
    "Cập nhật dịch vụ thành công",
    200,
    { service: result }
  );
});

exports.delete = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const service = await serviceService.getServiceById(id);

  if (!service) {
    return apiResponse.notFound(res, "Dịch vụ không tồn tại");
  }

  await serviceService.deleteService(id);
  return apiResponse.deleted(res, "Xóa dịch vụ thành công");
});
