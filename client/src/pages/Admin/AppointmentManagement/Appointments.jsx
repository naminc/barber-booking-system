import { useState, useEffect, useCallback } from "react";
import { Calendar, RefreshCw, Plus } from "lucide-react";
import { useNavigate } from "react-router-dom";
import toast, { Toaster } from "react-hot-toast";
import { getApiErrorMessage } from "../../../api/apiResponse";
import { useAppointments, useDebounce } from "../../../hooks";
import LoadingState from "../../../components/LoadingState";
import ErrorState from "../../../components/ErrorState";
import {
  StatsCards,
  AppointmentTable,
  SearchFilter,
  Pagination,
} from "./components";

export default function Appointments() {
  const navigate = useNavigate();
  const {
    appointments,
    loading,
    error,
    fetchAllAppointments,
    updateAppointmentStatus,
    deleteAppointment,
  } = useAppointments();

  // State cho filtering và searching
  const [statusFilter, setStatusFilter] = useState("");
  const [searchTerm, setSearchTerm] = useState("");

  // State cho pagination và sorting
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [sortField, setSortField] = useState("created_at");
  const [sortOrder, setSortOrder] = useState("desc");

  // State cho giao diện
  const [updating, setUpdating] = useState(null);
  const [deleting, setDeleting] = useState(null);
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
    pending: 0,
    confirmed: 0,
    completed: 0,
    cancelled: 0,
  });

  // Debounce search term
  const debouncedSearchTerm = useDebounce(searchTerm, 500);

  // Fetch stats một lần khi component mount (cố định, không thay đổi)
  useEffect(() => {
    const fetchStats = async () => {
      try {
        const response = await fetchAllAppointments({ page: 1, limit: 999999 });
        if (response.data) {
          const allAppointments = response.data;
          setStats({
            total: allAppointments.length,
            pending: allAppointments.filter((a) => a.status === "pending")
              .length,
            confirmed: allAppointments.filter((a) => a.status === "confirmed")
              .length,
            completed: allAppointments.filter((a) => a.status === "completed")
              .length,
            cancelled: allAppointments.filter((a) => a.status === "cancelled")
              .length,
          });
        }
      } catch (err) {
        console.error("Error fetching stats:", err);
      }
    };
    fetchStats();
  }, []); // Chỉ chạy 1 lần khi mount

  // Fetch appointments khi có thay đổi filter, sort, pagination hoặc search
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

        const response = await fetchAllAppointments(params);

        // Cập nhật thông tin phân trang
        if (response.pagination) {
          setPagination(response.pagination);
        }
      } catch (err) {
        console.error("Error fetching appointments:", err);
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
  ]);

  // Reset về trang 1 khi thay đổi filter hoặc search
  useEffect(() => {
    setCurrentPage(1);
  }, [debouncedSearchTerm, statusFilter, itemsPerPage]);

  const handleStatusChange = async (id, newStatus) => {
    try {
      setUpdating(id);
      await updateAppointmentStatus(id, newStatus);
      toast.success("Cập nhật trạng thái thành công");

      // Làm mới dữ liệu
      const params = {
        page: currentPage,
        limit: itemsPerPage,
        sort: `${sortField}:${sortOrder}`,
        search: debouncedSearchTerm,
      };
      if (statusFilter) params["filter[status]"] = statusFilter;

      await fetchAllAppointments(params);

      // Làm mới thống kê
      const statsResponse = await fetchAllAppointments({
        page: 1,
        limit: 999999,
      });
      if (statsResponse.data) {
        const allAppointments = statsResponse.data;
        setStats({
          total: allAppointments.length,
          pending: allAppointments.filter((a) => a.status === "pending").length,
          confirmed: allAppointments.filter((a) => a.status === "confirmed")
            .length,
          completed: allAppointments.filter((a) => a.status === "completed")
            .length,
          cancelled: allAppointments.filter((a) => a.status === "cancelled")
            .length,
        });
      }
    } catch (err) {
      toast.error(getApiErrorMessage(err, "Cập nhật trạng thái thất bại"));
    } finally {
      setUpdating(null);
    }
  };

  const handleSearchChange = useCallback((value) => {
    setSearchTerm(value);
  }, []);

  const handleStatusFilterChange = useCallback((value) => {
    setStatusFilter(value);
  }, []);

  const handleDelete = async (id) => {
    if (
      !window.confirm(
        "Bạn có chắc chắn muốn xóa lịch hẹn này? Hành động này không thể hoàn tác."
      )
    ) {
      return;
    }

    try {
      setDeleting(id);
      const result = await deleteAppointment(id);
      toast.success(result.message || "Xóa lịch hẹn thành công");

      // Làm mới dữ liệu
      const params = {
        page: currentPage,
        limit: itemsPerPage,
        sort: `${sortField}:${sortOrder}`,
        search: debouncedSearchTerm,
      };
      if (statusFilter) params["filter[status]"] = statusFilter;

      await fetchAllAppointments(params);

      // Làm mới thống kê
      const statsResponse = await fetchAllAppointments({
        page: 1,
        limit: 999999,
      });
      if (statsResponse.data) {
        const allAppointments = statsResponse.data;
        setStats({
          total: allAppointments.length,
          pending: allAppointments.filter((a) => a.status === "pending").length,
          confirmed: allAppointments.filter((a) => a.status === "confirmed")
            .length,
          completed: allAppointments.filter((a) => a.status === "completed")
            .length,
          cancelled: allAppointments.filter((a) => a.status === "cancelled")
            .length,
        });
      }
    } catch (err) {
      toast.error(getApiErrorMessage(err, "Xóa lịch hẹn thất bại"));
    } finally {
      setDeleting(null);
    }
  };

  const handleRefresh = async () => {
    try {
      setRefreshing(true);

      const params = {
        page: currentPage,
        limit: itemsPerPage,
        sort: `${sortField}:${sortOrder}`,
        search: debouncedSearchTerm,
      };
      if (statusFilter) params["filter[status]"] = statusFilter;

      await fetchAllAppointments(params);

      // Làm mới thống kê
      const statsResponse = await fetchAllAppointments({
        page: 1,
        limit: 999999,
      });
      if (statsResponse.data) {
        const allAppointments = statsResponse.data;
        setStats({
          total: allAppointments.length,
          pending: allAppointments.filter((a) => a.status === "pending").length,
          confirmed: allAppointments.filter((a) => a.status === "confirmed")
            .length,
          completed: allAppointments.filter((a) => a.status === "completed")
            .length,
          cancelled: allAppointments.filter((a) => a.status === "cancelled")
            .length,
        });
      }

      toast.success("Đã làm mới danh sách lịch hẹn");
    } catch (err) {
      toast.error("Không thể làm mới danh sách");
    } finally {
      setRefreshing(false);
    }
  };

  const handleSort = (field) => {
    if (sortField === field) {
      // Đảo chiều sắp xếp nếu click vào cùng trường
      setSortOrder(sortOrder === "asc" ? "desc" : "asc");
    } else {
      // Set field mới và default là desc
      setSortField(field);
      setSortOrder("desc");
    }
  };

  const handlePageChange = (newPage) => {
    setCurrentPage(newPage);
  };

  const handleLimitChange = (newLimit) => {
    setItemsPerPage(newLimit);
  };

  if (loading && appointments.length === 0) return <LoadingState />;
  if (error) return <ErrorState error={error} onRetry={handleRefresh} />;

  return (
    <div className="space-y-6">
      <Toaster position="top-right" />

      {/* Header */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 sm:p-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center">
            <div className="p-3 bg-blue-100 rounded-lg">
              <Calendar className="h-6 w-6 text-blue-600" />
            </div>
            <div className="ml-4">
              <h1 className="text-xl sm:text-2xl font-bold text-gray-900">
                Quản lý lịch hẹn
              </h1>
              <p className="text-sm sm:text-base text-gray-600 mt-1">
                Xem và quản lý lịch hẹn khách hàng
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 w-full sm:w-auto">
            <button
              onClick={handleRefresh}
              disabled={refreshing}
              className="flex-1 sm:flex-initial p-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition disabled:opacity-50"
              title="Làm mới"
            >
              <RefreshCw
                className={`h-5 w-5 ${refreshing ? "animate-spin" : ""}`}
              />
            </button>
            <button
              onClick={() => navigate("/admin/bookings/add")}
              className="flex-1 sm:flex-initial flex items-center justify-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition"
            >
              <Plus className="h-4 w-4" />
              <span className="whitespace-nowrap">Thêm lịch hẹn</span>
            </button>
          </div>
        </div>
      </div>

      {/* Search and Filter */}
      <SearchFilter
        searchTerm={searchTerm}
        onSearchChange={handleSearchChange}
        statusFilter={statusFilter}
        onStatusChange={handleStatusFilterChange}
        totalCount={pagination.total}
        loading={loading}
      />

      {/* Stats Cards */}
      <StatsCards stats={stats} />

      {/* Appointments Table */}
      {appointments.length === 0 ? (
        <div className="bg-white rounded-lg shadow p-12 text-center">
          <Calendar className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">
            Chưa có lịch hẹn
          </h3>
          <p className="text-gray-500">
            {searchTerm || statusFilter
              ? "Không tìm thấy lịch hẹn nào khớp với tiêu chí tìm kiếm"
              : "Chưa có lịch hẹn nào trong hệ thống"}
          </p>
        </div>
      ) : (
        <>
          <AppointmentTable
            appointments={appointments}
            onUpdateStatus={handleStatusChange}
            onDelete={handleDelete}
            onSort={handleSort}
            sortField={sortField}
            sortOrder={sortOrder}
            updating={updating}
            deleting={deleting}
            loading={loading}
          />
          <Pagination
            currentPage={currentPage}
            totalPages={pagination.totalPages}
            onPageChange={handlePageChange}
            itemsPerPage={itemsPerPage}
            onLimitChange={handleLimitChange}
            totalItems={pagination.total}
          />
        </>
      )}
    </div>
  );
}
