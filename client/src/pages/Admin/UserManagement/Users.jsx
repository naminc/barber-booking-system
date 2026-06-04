import { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { UserPlus, RefreshCw, Users as UsersIcon } from "lucide-react";
import toast, { Toaster } from "react-hot-toast";
import { getApiErrorMessage } from "../../../api/apiResponse";
import { useUsers, useDebounce } from "../../../hooks";
import LoadingState from "../../../components/LoadingState";
import ErrorState from "../../../components/ErrorState";
import {
  StatsCards,
  SearchFilter,
  UserTable,
  Pagination,
  EmptyState,
} from "./components";

export default function Users() {
  const navigate = useNavigate();
  const { users, loading, error, toggleUserStatus, fetchUsers } = useUsers();

  // State cho filtering và searching
  const [statusFilter, setStatusFilter] = useState("");
  const [roleFilter, setRoleFilter] = useState("");
  const [searchTerm, setSearchTerm] = useState("");

  // State cho pagination và sorting
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [sortField, setSortField] = useState("created_at");
  const [sortOrder, setSortOrder] = useState("desc");

  // State cho giao diện
  const [toggling, setToggling] = useState(null);
  const [refreshing, setRefreshing] = useState(false);
  const [pagination, setPagination] = useState({
    total: 0,
    page: 1,
    limit: 10,
    totalPages: 0,
  });

  // State cho stats (cố định, không thay đổi theo filter)
  const [stats, setStats] = useState({
    total: 0,
    customers: 0,
    admins: 0,
    active: 0,
  });

  // Debounce search term
  const debouncedSearchTerm = useDebounce(searchTerm, 500);

  // Fetch stats một lần khi component mount (cố định, không thay đổi)
  useEffect(() => {
    const fetchStats = async () => {
      try {
        const response = await fetchUsers({ page: 1, limit: 999999 });
        if (response.data) {
          const allUsers = response.data;
          setStats({
            total: allUsers.length,
            customers: allUsers.filter((u) => u.role === "user").length,
            admins: allUsers.filter((u) => u.role === "admin").length,
            active: allUsers.filter((u) => u.status === "active").length,
          });
        }
      } catch (err) {
        console.error("Error fetching stats:", err);
      }
    };
    fetchStats();
  }, []); // Chỉ chạy 1 lần khi mount

  // Fetch users khi có thay đổi filter, sort, pagination hoặc search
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
        if (roleFilter) {
          params["filter[role]"] = roleFilter;
        }

        const response = await fetchUsers(params);
        if (response.pagination) {
          setPagination(response.pagination);
        }
      } catch (err) {
        console.error("Error fetching users:", err);
      }
    };

    fetchData();
  }, [
    currentPage,
    itemsPerPage,
    sortField,
    sortOrder,
    debouncedSearchTerm,
    statusFilter,
    roleFilter,
  ]);

  // Reset về trang 1 khi tìm kiếm hoặc bộ lọc thay đổi
  useEffect(() => {
    setCurrentPage(1);
  }, [debouncedSearchTerm, statusFilter, roleFilter]);

  // Các hàm xử lý
  const handleRefresh = async () => {
    setRefreshing(true);
    try {
      // Làm mới cả thống kê và dữ liệu
      const [statsResponse] = await Promise.all([
        fetchUsers({ page: 1, limit: 999999 }),
        fetchUsers({
          page: currentPage,
          limit: itemsPerPage,
          sort: `${sortField}:${sortOrder}`,
          search: debouncedSearchTerm,
          ...(statusFilter && { "filter[status]": statusFilter }),
          ...(roleFilter && { "filter[role]": roleFilter }),
        }),
      ]);

      if (statsResponse.data) {
        const allUsers = statsResponse.data;
        setStats({
          total: allUsers.length,
          customers: allUsers.filter((u) => u.role === "user").length,
          admins: allUsers.filter((u) => u.role === "admin").length,
          active: allUsers.filter((u) => u.status === "active").length,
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

  const handleRoleFilterChange = useCallback((value) => {
    setRoleFilter(value);
  }, []);

  const handleToggleStatus = async (userId, currentStatus, userName) => {
    const action = currentStatus === "active" ? "khóa" : "mở khóa";
    if (
      window.confirm(
        `Bạn có chắc chắn muốn ${action} người dùng "${userName}"?`
      )
    ) {
      try {
        setToggling(userId);
        const result = await toggleUserStatus(userId, currentStatus);
        toast.success(result.message);

        // Làm mới thống kê sau khi thay đổi
        const statsResponse = await fetchUsers({ page: 1, limit: 999999 });
        if (statsResponse.data) {
          const allUsers = statsResponse.data;
          setStats({
            total: allUsers.length,
            customers: allUsers.filter((u) => u.role === "user").length,
            admins: allUsers.filter((u) => u.role === "admin").length,
            active: allUsers.filter((u) => u.status === "active").length,
          });
        }
      } catch (err) {
        toast.error(getApiErrorMessage(err, "Thay đổi trạng thái thất bại"));
      } finally {
        setToggling(null);
      }
    }
  };

  if (loading && users.length === 0 && !refreshing) return <LoadingState />;
  if (error) return <ErrorState error={error} onRetry={handleRefresh} />;

  const hasActiveFilters = searchTerm || statusFilter || roleFilter;

  return (
    <div className="space-y-6">
      <Toaster position="top-right" />

      {/* Header */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 sm:p-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center">
            <div className="p-3 bg-purple-100 rounded-lg">
              <UsersIcon className="h-6 w-6 text-purple-600" />
            </div>
            <div className="ml-4">
              <h1 className="text-xl sm:text-2xl font-bold text-gray-900">
                Quản lý người dùng
              </h1>
              <p className="text-sm sm:text-base text-gray-600 mt-1">
                Quản lý thông tin khách hàng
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
              onClick={() => navigate("/admin/users/add")}
              className="flex-1 sm:flex-initial flex items-center justify-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition"
            >
              <UserPlus className="h-4 w-4" />
              <span className="whitespace-nowrap">Thêm người dùng</span>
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
        roleFilter={roleFilter}
        onStatusChange={handleStatusFilterChange}
        onRoleChange={handleRoleFilterChange}
        totalCount={pagination.total}
        loading={loading}
      />

      {/* User Table */}
      {users.length > 0 ? (
        <>
          <UserTable
            users={users}
            onEdit={(user) => navigate(`/admin/users/edit/${user.id}`)}
            onToggleStatus={handleToggleStatus}
            toggling={toggling}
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
