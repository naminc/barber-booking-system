const Review = require("../models/Review");
const AppError = require("../utils/AppError");

exports.getAllReviews = async (options) => {
  if (options) {
    return await Review.getAll(options);
  }

  return await Review.getAllSimple();
};

exports.getReviewById = async (id) => {
  const review = await Review.getById(id);

  if (!review) {
    throw new AppError("Đánh giá không tồn tại", 404);
  }

  return review;
};

exports.createReview = async (data) => {
  const reviewId = await Review.create(data);
  return await Review.getById(reviewId);
};

exports.updateReview = async (id, data) => {
  const review = await Review.getById(id);

  if (!review) {
    throw new AppError("Đánh giá không tồn tại", 404);
  }

  const updateData = {};
  if (data.rating !== undefined) updateData.rating = data.rating;
  if (data.comment !== undefined) updateData.comment = data.comment;
  if (data.experience !== undefined) updateData.experience = data.experience;
  if (data.status !== undefined) updateData.status = data.status;

  return await Review.update(id, updateData);
};

exports.deleteReview = async (id) => {
  const review = await Review.getById(id);

  if (!review) {
    throw new AppError("Đánh giá không tồn tại", 404);
  }

  const affected = await Review.delete(id);
  if (affected === 0) {
    throw new AppError("Xóa đánh giá thất bại", 500);
  }

  return { message: "Xóa đánh giá thành công" };
};

exports.updateReviewStatus = async (id, status) => {
  const review = await Review.getById(id);

  if (!review) {
    throw new AppError("Đánh giá không tồn tại", 404);
  }

  return await Review.updateStatus(id, status);
};

exports.getReviewsByService = async (serviceId, options = {}) => {
  return await Review.getByService(serviceId, options);
};

exports.getReviewsByStaff = async (staffId, options = {}) => {
  return await Review.getByStaff(staffId, options);
};

exports.getReviewsByUser = async (userId) => {
  return await Review.getByUser(userId);
};
