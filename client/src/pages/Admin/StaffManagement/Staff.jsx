import { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { UserPlus, RefreshCw, Users } from "lucide-react";
import toast, { Toaster } from "react-hot-toast";
import { useStaff, useDebounce } from "../../../hooks";
import LoadingState from "../../../components/LoadingState";
import ErrorState from "../../../components/ErrorState";
import {
  StatsCards,
  SearchFilter,
  StaffTable,
  Pagination,
  EmptyState,
} from "./components";

export default function Staff() {
  const navigate = useNavigate();
  const { staff, loading, error, deleteStaff, toggleStaffStatus, fetchStaff } =
    useStaff();

  // Các state
  const [deleting, setDeleting] = useState(null);
  const [toggling, setToggling] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [sortField, setSortField] = useState("id");
  const [sortOrder, setSortOrder] = useState("desc");
  const [refreshing, setRefreshing] = useState(false);
  const [pagination, setPagination] = useState({
    total: 0,
    page: 1,
    limit: 10,
    totalPages: 0,
  });

  // State cho thống kê (cố định)
  const [stats, setStats] = useState({
    total: 0,
    active: 0,
    inactive: 0,
  });

  // Debounce search term
  const debouncedSearchTerm = useDebounce(searchTerm, 500);

  // Fetch stats một lần khi component mount
  useEffect(() => {
    const fetchStats = async () => {
      try {
        const response = await fetchStaff({ page: 1, limit: 999999 });
        if (response.data) {
          const allStaff = response.data;
          setStats({
            total: allStaff.length,
            active: allStaff.filter((s) => s.status === "active").length,
            inactive: allStaff.filter((s) => s.status === "inactive").length,
          });
        }
      } catch (err) {
        console.error("Error fetching stats:", err);
      }
    };
    fetchStats();
  }, []);

  // Fetch staff khi có thay đổi
  useEffect(() => {
    const fetchData = async () => {
      try {
        const params = {
          page: currentPage,
          limit: itemsPerPage,
          sort: `${sortField}:${sortOrder}`,
          search: debouncedSearchTerm,
        };

        if (filterStatus) {
          params["filter[status]"] = filterStatus;
        }

        const response = await fetchStaff(params);

        if (response.pagination) {
          setPagination(response.pagination);
        }
      } catch (err) {
        console.error("Error fetching staff:", err);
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
    filterStatus,
  ]);

  // Reset về trang 1 khi filter thay đổi
  useEffect(() => {
    setCurrentPage(1);
  }, [debouncedSearchTerm, filterStatus, itemsPerPage]);

  // Các hàm xử lý
  const handleRefresh = async () => {
    setRefreshing(true);
    try {
      const params = {
        page: currentPage,
        limit: itemsPerPage,
        sort: `${sortField}:${sortOrder}`,
        search: debouncedSearchTerm,
      };

      if (filterStatus) {
        params["filter[status]"] = filterStatus;
      }

      await fetchStaff(params);

      // Làm mới thống kê
      const response = await fetchStaff({ page: 1, limit: 999999 });
      if (response.data) {
        const allStaff = response.data;
        setStats({
          total: allStaff.length,
          active: allStaff.filter((s) => s.status === "active").length,
          inactive: allStaff.filter((s) => s.status === "inactive").length,
        });
      }

      toast.success("Đã làm mới dữ liệu!");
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

  const handleFilterChange = useCallback((value) => {
    setFilterStatus(value);
  }, []);

  const handleToggleStatus = async (staffId, currentStatus, staffName) => {
    const action = currentStatus === "active" ? "tắt hoạt động" : "kích hoạt";
    if (window.confirm(`Bạn có chắc chắn muốn ${action} thợ "${staffName}"?`)) {
      try {
        setToggling(staffId);
        const result = await toggleStaffStatus(staffId, currentStatus);

        // Làm mới thống kê sau khi thay đổi
        const response = await fetchStaff({ page: 1, limit: 999999 });
        if (response.data) {
          const allStaff = response.data;
          setStats({
            total: allStaff.length,
            active: allStaff.filter((s) => s.status === "active").length,
            inactive: allStaff.filter((s) => s.status === "inactive").length,
          });
        }

        toast.success(result.message || "Cập nhật trạng thái thành công");
      } catch (err) {
        toast.error(err.error || "Thay đổi trạng thái thất bại");
      } finally {
        setToggling(null);
      }
    }
  };

  const handleDelete = async (staffId, staffName) => {
    if (
      window.confirm(
        `Bạn có chắc chắn muốn xóa thợ "${staffName}"? Hành động này không thể hoàn tác.`
      )
    ) {
      try {
        setDeleting(staffId);
        const result = await deleteStaff(staffId);

        // Làm mới thống kê sau khi xóa
        const response = await fetchStaff({ page: 1, limit: 999999 });
        if (response.data) {
          const allStaff = response.data;
          setStats({
            total: allStaff.length,
            active: allStaff.filter((s) => s.status === "active").length,
            inactive: allStaff.filter((s) => s.status === "inactive").length,
          });
        }

        toast.success(result.message || "Xóa thợ thành công");
      } catch (err) {
        toast.error(err.error || "Xóa thợ thất bại");
      } finally {
        setDeleting(null);
      }
    }
  };

  if (loading && staff.length === 0) return <LoadingState />;
  if (error) return <ErrorState error={error} onRetry={handleRefresh} />;

  const hasActiveFilters = searchTerm || filterStatus;

  return (
    <div className="space-y-6">
      <Toaster position="top-right" />

      {/* Header */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 sm:p-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center">
            <div className="p-3 bg-teal-100 rounded-lg">
              <Users className="h-6 w-6 text-teal-600" />
            </div>
            <div className="ml-4">
              <h1 className="text-xl sm:text-2xl font-bold text-gray-900">
                Quản lý thợ
              </h1>
              <p className="text-sm sm:text-base text-gray-600 mt-1">
                Quản lý thông tin thợ cắt tóc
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
            <button
              onClick={() => navigate("/admin/staff/add")}
              className="flex-1 sm:flex-initial flex items-center justify-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition"
            >
              <UserPlus className="h-4 w-4" />
              <span className="whitespace-nowrap">Thêm thợ</span>
            </button>
          </div>
        </div>
      </div>

      {/* Search and Filter */}
      <SearchFilter
        searchTerm={searchTerm}
        onSearchChange={handleSearchChange}
        statusFilter={filterStatus}
        onStatusChange={handleFilterChange}
        totalCount={pagination.total}
        loading={loading}
      />

      {/* Stats Cards */}
      <StatsCards stats={stats} />

      {/* Staff Table */}
      {staff.length > 0 ? (
        <>
          <StaffTable
            staff={staff}
            onEdit={(member) => navigate(`/admin/staff/edit/${member.id}`)}
            onDelete={handleDelete}
            onToggleStatus={handleToggleStatus}
            deleting={deleting}
            toggling={toggling}
            sortField={sortField}
            sortOrder={sortOrder}
            onSort={handleSort}
          />

          {/* Pagination */}
          <Pagination
            currentPage={currentPage}
            totalPages={pagination.totalPages}
            itemsPerPage={itemsPerPage}
            totalItems={pagination.total}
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
