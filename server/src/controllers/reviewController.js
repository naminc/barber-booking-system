const reviewService = require("../services/reviewService");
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
    : undefined;
};

exports.getAll = asyncHandler(async (req, res) => {
  const options = getQueryOptions(req.query) || { filter: {} };

  if (req.user?.role !== "admin") {
    options.filter = { ...(options.filter || {}), status: "approved" };
  }

  const reviews = await reviewService.getAllReviews(options);

  if (reviews?.pagination) {
    return apiResponse.paginated(
      res,
      reviews.data,
      reviews.pagination,
      "Lấy danh sách đánh giá thành công"
    );
  }

  return apiResponse.success(
    res,
    reviews,
    "Lấy danh sách đánh giá thành công",
    200,
    { reviews }
  );
});

exports.getById = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const review = await reviewService.getReviewById(id);

  if (req.user?.role !== "admin" && review.status !== "approved") {
    return apiResponse.notFound(res, "Đánh giá không tồn tại");
  }

  return apiResponse.success(
    res,
    review,
    "Lấy thông tin đánh giá thành công",
    200,
    { review }
  );
});

exports.create = asyncHandler(async (req, res) => {
  const { user_id, service_id, staff_id, rating, comment, experience } =
    req.body;

  const newReview = await reviewService.createReview({
    user_id: req.user.role === "admin" && user_id ? user_id : req.user.id,
    service_id,
    staff_id,
    rating,
    comment,
    experience,
    status: "pending",
  });

  return apiResponse.success(
    res,
    newReview,
    "Tạo đánh giá thành công",
    201,
    { review: newReview }
  );
});

exports.update = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const updatedReview = await reviewService.updateReview(id, req.body);

  return apiResponse.success(
    res,
    updatedReview,
    "Cập nhật đánh giá thành công",
    200,
    { review: updatedReview }
  );
});

exports.delete = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const result = await reviewService.deleteReview(id);

  return apiResponse.success(res, result, result.message);
});

exports.updateStatus = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { status } = req.body;
  const updatedReview = await reviewService.updateReviewStatus(id, status);

  return apiResponse.success(
    res,
    updatedReview,
    "Cập nhật trạng thái đánh giá thành công",
    200,
    { review: updatedReview }
  );
});

exports.getByService = asyncHandler(async (req, res) => {
  const { serviceId } = req.params;
  const reviews = await reviewService.getReviewsByService(serviceId, {
    onlyApproved: req.user?.role !== "admin",
  });

  return apiResponse.success(
    res,
    reviews,
    "Lấy danh sách đánh giá thành công",
    200,
    { reviews }
  );
});

exports.getByStaff = asyncHandler(async (req, res) => {
  const { staffId } = req.params;
  const reviews = await reviewService.getReviewsByStaff(staffId, {
    onlyApproved: req.user?.role !== "admin",
  });

  return apiResponse.success(
    res,
    reviews,
    "Lấy danh sách đánh giá thành công",
    200,
    { reviews }
  );
});

exports.getByUser = asyncHandler(async (req, res) => {
  const { userId } = req.params;
  const reviews = await reviewService.getReviewsByUser(userId);

  return apiResponse.success(
    res,
    reviews,
    "Lấy danh sách đánh giá thành công",
    200,
    { reviews }
  );
});
