import { useState, useEffect, useCallback } from "react";
import { Star, RefreshCw } from "lucide-react";
import toast, { Toaster } from "react-hot-toast";
import { useReviews, useDebounce } from "../../../hooks";
import LoadingState from "../../../components/LoadingState";
import ErrorState from "../../../components/ErrorState";
import {
  StatsCards,
  SearchFilter,
  ReviewTable,
  Pagination,
  EmptyState,
} from "./components";

export default function Reviews() {
  const {
    reviews,
    loading,
    error,
    updateReviewStatus,
    deleteReview,
    fetchReviews,
  } = useReviews();

  // State cho filtering và searching
  const [statusFilter, setStatusFilter] = useState("");
  const [ratingFilter, setRatingFilter] = useState("");
  const [searchTerm, setSearchTerm] = useState("");

  // State cho pagination và sorting
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [sortField, setSortField] = useState("created_at");
  const [sortOrder, setSortOrder] = useState("desc");

  // State cho giao diện
  const [toggling, setToggling] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [refreshing, setRefreshing] = useState(false);
  const [expandedId, setExpandedId] = useState(null);
  const [pagination, setPagination] = useState({
    total: 0,
    page: 1,
    limit: 10,
    totalPages: 0,
  });

  // State cho stats (cố định, không thay đổi theo filter)
  const [stats, setStats] = useState({
    total: 0,
    pending: 0,
    approved: 0,
    rejected: 0,
    avgRating: 0,
  });

  // Debounce search term
  const debouncedSearchTerm = useDebounce(searchTerm, 500);

  // Fetch stats một lần khi component mount (cố định, không thay đổi)
  useEffect(() => {
    const fetchStats = async () => {
      try {
        const response = await fetchReviews({ page: 1, limit: 999999 });
        if (response.data) {
          const allReviews = response.data;
          const totalRating = allReviews.reduce((sum, r) => sum + r.rating, 0);
          setStats({
            total: allReviews.length,
            pending: allReviews.filter((r) => r.status === "pending").length,
            approved: allReviews.filter((r) => r.status === "approved").length,
            rejected: allReviews.filter((r) => r.status === "rejected").length,
            avgRating:
              allReviews.length > 0
                ? (totalRating / allReviews.length).toFixed(1)
                : 0,
          });
        }
      } catch (err) {
        console.error("Error fetching stats:", err);
      }
    };
    fetchStats();
  }, []); // Chỉ chạy 1 lần khi mount

  // Fetch reviews khi có thay đổi filter, sort, pagination hoặc search
  useEffect(() => {
    const fetchData = async () => {
      try {
        // Xây dựng các tham số truy vấn
        const params = {
          page: currentPage,
          limit: itemsPerPage,
          sort: `${sortField}:${sortOrder}`,
          search: debouncedSearchTerm,
        };

        // Thêm các bộ lọc
        if (statusFilter) {
          params["filter[status]"] = statusFilter;
        }
        if (ratingFilter) {
          params["filter[rating]"] = ratingFilter;
        }

        const response = await fetchReviews(params);
        if (response.pagination) {
          setPagination(response.pagination);
        }
      } catch (err) {
        console.error("Error fetching reviews:", err);
      }
    };

    fetchData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    currentPage,
    itemsPerPage,
    sortField,
    sortOrder,
    debouncedSearchTerm,
    statusFilter,
    ratingFilter,
  ]);

  // Reset về trang 1 khi tìm kiếm hoặc bộ lọc thay đổi
  useEffect(() => {
    setCurrentPage(1);
  }, [debouncedSearchTerm, statusFilter, ratingFilter]);

  // Các hàm xử lý
  const handleRefresh = async () => {
    setRefreshing(true);
    try {
      // Làm mới cả thống kê và dữ liệu
      const [statsResponse] = await Promise.all([
        fetchReviews({ page: 1, limit: 999999 }),
        fetchReviews({
          page: currentPage,
          limit: itemsPerPage,
          sort: `${sortField}:${sortOrder}`,
          search: debouncedSearchTerm,
          ...(statusFilter && { "filter[status]": statusFilter }),
          ...(ratingFilter && { "filter[rating]": ratingFilter }),
        }),
      ]);

      if (statsResponse.data) {
        const allReviews = statsResponse.data;
        const totalRating = allReviews.reduce((sum, r) => sum + r.rating, 0);
        setStats({
          total: allReviews.length,
          pending: allReviews.filter((r) => r.status === "pending").length,
          approved: allReviews.filter((r) => r.status === "approved").length,
          rejected: allReviews.filter((r) => r.status === "rejected").length,
          avgRating:
            allReviews.length > 0
              ? (totalRating / allReviews.length).toFixed(1)
              : 0,
        });
      }
      toast.success("Đã làm mới dữ liệu");
    } catch (err) {
      toast.error("Không thể làm mới dữ liệu");
    } finally {
      setRefreshing(false);
    }
  };

  const handleSort = (field) => {
    if (sortField === field) {
      setSortOrder(sortOrder === "asc" ? "desc" : "asc");
    } else {
      setSortField(field);
      setSortOrder("asc");
    }
    setCurrentPage(1);
  };

  const handlePageChange = (page) => {
    setCurrentPage(page);
  };

  const handleLimitChange = (limit) => {
    setItemsPerPage(limit);
    setCurrentPage(1);
  };

  const handleSearchChange = useCallback((value) => {
    setSearchTerm(value);
  }, []);

  const handleStatusFilterChange = useCallback((value) => {
    setStatusFilter(value);
  }, []);

  const handleRatingFilterChange = useCallback((value) => {
    setRatingFilter(value);
  }, []);

  const handleToggleStatus = async (reviewId, currentStatus, userName) => {
    const action = currentStatus === "approved" ? "từ chối" : "duyệt";
    if (
      window.confirm(
        `Bạn có chắc chắn muốn ${action} đánh giá của "${userName}"?`
      )
    ) {
      try {
        setToggling(reviewId);
        const result = await updateReviewStatus(reviewId, currentStatus);
        toast.success(result.message);

        // Làm mới thống kê sau khi thay đổi
        const statsResponse = await fetchReviews({ page: 1, limit: 999999 });
        if (statsResponse.data) {
          const allReviews = statsResponse.data;
          const totalRating = allReviews.reduce((sum, r) => sum + r.rating, 0);
          setStats({
            total: allReviews.length,
            pending: allReviews.filter((r) => r.status === "pending").length,
            approved: allReviews.filter((r) => r.status === "approved").length,
            rejected: allReviews.filter((r) => r.status === "rejected").length,
            avgRating:
              allReviews.length > 0
                ? (totalRating / allReviews.length).toFixed(1)
                : 0,
          });
        }
      } catch (err) {
        toast.error(err.error || "Thay đổi trạng thái thất bại");
      } finally {
        setToggling(null);
      }
    }
  };

  const handleDelete = async (reviewId, userName) => {
    if (
      window.confirm(
        `Bạn có chắc chắn muốn xóa đánh giá của "${userName}"? Hành động này không thể hoàn tác.`
      )
    ) {
      try {
        setDeleting(reviewId);
        const result = await deleteReview(reviewId);
        toast.success(result.message);

        // Làm mới thống kê sau khi xóa
        const statsResponse = await fetchReviews({ page: 1, limit: 999999 });
        if (statsResponse.data) {
          const allReviews = statsResponse.data;
          const totalRating = allReviews.reduce((sum, r) => sum + r.rating, 0);
          setStats({
            total: allReviews.length,
            pending: allReviews.filter((r) => r.status === "pending").length,
            approved: allReviews.filter((r) => r.status === "approved").length,
            rejected: allReviews.filter((r) => r.status === "rejected").length,
            avgRating:
              allReviews.length > 0
                ? (totalRating / allReviews.length).toFixed(1)
                : 0,
          });
        }
      } catch (err) {
        toast.error(err.error || "Xóa đánh giá thất bại");
      } finally {
        setDeleting(null);
      }
    }
  };

  const handleToggleExpand = (reviewId) => {
    setExpandedId(expandedId === reviewId ? null : reviewId);
  };

  if (loading && reviews.length === 0 && !refreshing) return <LoadingState />;
  if (error) return <ErrorState error={error} onRetry={handleRefresh} />;

  const hasActiveFilters = searchTerm || statusFilter || ratingFilter;

  return (
    <div className="space-y-6">
      <Toaster position="top-right" />

      {/* Header */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 sm:p-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center">
            <div className="p-3 bg-yellow-100 rounded-lg">
              <Star className="h-6 w-6 text-yellow-600" />
            </div>
            <div className="ml-4">
              <h1 className="text-xl sm:text-2xl font-bold text-gray-900">
                Quản lý đánh giá
              </h1>
              <p className="text-sm sm:text-base text-gray-600 mt-1">
                Quản lý và kiểm duyệt đánh giá từ khách hàng
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 w-full sm:w-auto">
            <button
              onClick={handleRefresh}
              disabled={refreshing}
              className="flex-1 sm:flex-initial p-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition disabled:opacity-50 disabled:cursor-not-allowed"
              title="Làm mới"
            >
              <RefreshCw
                className={`h-4 w-4 ${refreshing ? "animate-spin" : ""}`}
              />
            </button>
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <StatsCards stats={stats} />

      {/* Search and Filter */}
      <SearchFilter
        searchTerm={searchTerm}
        onSearchChange={handleSearchChange}
        statusFilter={statusFilter}
        ratingFilter={ratingFilter}
        onStatusChange={handleStatusFilterChange}
        onRatingChange={handleRatingFilterChange}
        totalCount={pagination.total}
        loading={loading}
      />

      {/* Review Table */}
      {reviews.length > 0 ? (
        <>
          <ReviewTable
            reviews={reviews}
            onToggleStatus={handleToggleStatus}
            onDelete={handleDelete}
            toggling={toggling}
            deleting={deleting}
            expandedId={expandedId}
            onToggleExpand={handleToggleExpand}
            sortField={sortField}
            sortOrder={sortOrder}
            onSort={handleSort}
          />

          {/* Pagination */}
          <Pagination
            currentPage={currentPage}
            totalPages={pagination.totalPages}
            totalItems={pagination.total}
            itemsPerPage={itemsPerPage}
            onPageChange={handlePageChange}
            onLimitChange={handleLimitChange}
          />
        </>
      ) : (
        <EmptyState hasFilters={hasActiveFilters} />
      )}
    </div>
  );
}
