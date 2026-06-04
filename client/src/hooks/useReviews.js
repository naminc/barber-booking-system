import { useState, useCallback } from "react";
import reviewsApi from "../api/reviewsApi";
import {
  getApiErrorMessage,
  unwrapApiData,
  unwrapPaginatedResponse,
} from "../api/apiResponse";

export const useReviews = () => {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchReviews = useCallback(async (params = {}) => {
    try {
      setLoading(true);
      setError(null);
      const response = await reviewsApi.getAllReviews(params);
      const result = unwrapPaginatedResponse(response, "reviews");

      setReviews(result.data);
      return result.pagination
        ? { data: result.data, pagination: result.pagination }
        : response;
    } catch (err) {
      const errorMessage = getApiErrorMessage(
        err,
        "Không thể tải danh sách đánh giá"
      );
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const deleteReview = useCallback(async (reviewId) => {
    try {
      await reviewsApi.deleteReview(reviewId);
      setReviews((prevReviews) =>
        prevReviews.filter((review) => review.id !== reviewId)
      );
      return { success: true, message: "Xóa đánh giá thành công" };
    } catch (err) {
      throw {
        error: getApiErrorMessage(err, "Xóa đánh giá thất bại"),
      };
    }
  }, []);

  const updateReview = useCallback(async (reviewId, data) => {
    try {
      const response = await reviewsApi.updateReview(reviewId, data);
      const reviewData = unwrapApiData(response, "review", {});

      setReviews((prevReviews) =>
        prevReviews.map((review) =>
          review.id === reviewId ? { ...review, ...reviewData } : review
        )
      );

      return response;
    } catch (err) {
      throw {
        error: getApiErrorMessage(err, "Cập nhật đánh giá thất bại"),
      };
    }
  }, []);

  const updateReviewStatus = useCallback(async (reviewId, currentStatus) => {
    try {
      const newStatus =
        currentStatus === "approved"
          ? "rejected"
          : currentStatus === "rejected"
          ? "approved"
          : "approved";
      await reviewsApi.updateReviewStatus(reviewId, newStatus);

      setReviews((prevReviews) =>
        prevReviews.map((review) =>
          review.id === reviewId ? { ...review, status: newStatus } : review
        )
      );

      return {
        success: true,
        message:
          newStatus === "approved"
            ? "Duyệt đánh giá thành công"
            : "Từ chối đánh giá thành công",
        newStatus,
      };
    } catch (err) {
      throw {
        error: getApiErrorMessage(err, "Thay đổi trạng thái thất bại"),
      };
    }
  }, []);

  const createReview = useCallback(async (data) => {
    try {
      const response = await reviewsApi.createReview(data);
      const reviewData = unwrapApiData(response, "review", null);

      if (reviewData) {
        setReviews((prevReviews) => [reviewData, ...prevReviews]);
      }

      return response;
    } catch (err) {
      throw {
        error: getApiErrorMessage(err, "Tạo đánh giá thất bại"),
      };
    }
  }, []);

  const filterByStatus = useCallback(
    (status) => {
      if (status === "all") return reviews;
      return reviews.filter((review) => review.status === status);
    },
    [reviews]
  );

  const filterByRating = useCallback(
    (rating) => {
      if (rating === "all") return reviews;
      return reviews.filter((review) => review.rating === parseInt(rating));
    },
    [reviews]
  );

  const searchReviews = useCallback(
    (searchTerm) => {
      if (!searchTerm) return reviews;
      const term = searchTerm.toLowerCase();
      return reviews.filter(
        (review) =>
          review.user_name?.toLowerCase().includes(term) ||
          review.staff_name?.toLowerCase().includes(term) ||
          review.service_name?.toLowerCase().includes(term) ||
          review.comment?.toLowerCase().includes(term)
      );
    },
    [reviews]
  );

  return {
    reviews,
    loading,
    error,
    fetchReviews,
    deleteReview,
    updateReview,
    createReview,
    updateReviewStatus,
    filterByStatus,
    filterByRating,
    searchReviews,
  };
};
