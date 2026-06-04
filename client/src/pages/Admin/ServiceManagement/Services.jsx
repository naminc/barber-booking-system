import { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { Plus, RefreshCw, Scissors } from "lucide-react";
import toast, { Toaster } from "react-hot-toast";
import { getApiErrorMessage } from "../../../api/apiResponse";
import { useServices, useDebounce } from "../../../hooks";
import LoadingState from "../../../components/LoadingState";
import ErrorState from "../../../components/ErrorState";
import {
  StatsCards,
  SearchFilter,
  ServiceTable,
  Pagination,
  EmptyState,
} from "./components";

export default function Services() {
  const navigate = useNavigate();
  const { services, loading, error, deleteService, fetchServices } =
    useServices();

  // Các state
  const [deleting, setDeleting] = useState(null);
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
        const response = await fetchServices({ page: 1, limit: 999999 });
        if (response.data) {
          const allServices = response.data;
          setStats({
            total: allServices.length,
            active: allServices.filter((s) => s.status === "active").length,
            inactive: allServices.filter((s) => s.status === "inactive").length,
          });
        }
      } catch (err) {
        console.error("Error fetching stats:", err);
      }
    };
    fetchStats();
  }, []);

  // Fetch services khi có thay đổi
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

        const response = await fetchServices(params);

        if (response.pagination) {
          setPagination(response.pagination);
        }
      } catch (err) {
        console.error("Error fetching services:", err);
      }
    };

    fetchData();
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

      await fetchServices(params);

      // Làm mới thống kê
      const response = await fetchServices({ page: 1, limit: 999999 });
      if (response.data) {
        const allServices = response.data;
        setStats({
          total: allServices.length,
          active: allServices.filter((s) => s.status === "active").length,
          inactive: allServices.filter((s) => s.status === "inactive").length,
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

  const handleDeleteService = async (serviceId, serviceName) => {
    if (
      window.confirm(
        `Bạn có chắc chắn muốn xóa dịch vụ "${serviceName}"? Hành động này không thể hoàn tác.`
      )
    ) {
      try {
        setDeleting(serviceId);
        const result = await deleteService(serviceId);

        // Làm mới thống kê sau khi xóa
        const response = await fetchServices({ page: 1, limit: 999999 });
        if (response.data) {
          const allServices = response.data;
          setStats({
            total: allServices.length,
            active: allServices.filter((s) => s.status === "active").length,
            inactive: allServices.filter((s) => s.status === "inactive").length,
          });
        }

        toast.success(result.message);
      } catch (err) {
        toast.error(getApiErrorMessage(err, "Xóa dịch vụ thất bại"));
      } finally {
        setDeleting(null);
      }
    }
  };

  if (loading && services.length === 0) return <LoadingState />;
  if (error) return <ErrorState error={error} onRetry={handleRefresh} />;

  const hasActiveFilters = searchTerm || filterStatus;

  return (
    <div className="space-y-6">
      <Toaster position="top-right" />

      {/* Header */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 sm:p-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center">
            <div className="p-3 bg-orange-100 rounded-lg">
              <Scissors className="h-6 w-6 text-orange-600" />
            </div>
            <div className="ml-4">
              <h1 className="text-xl sm:text-2xl font-bold text-gray-900">
                Quản lý dịch vụ
              </h1>
              <p className="text-sm sm:text-base text-gray-600 mt-1">
                Quản lý dịch vụ của cửa hàng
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
              onClick={() => navigate("/admin/services/add")}
              className="flex-1 sm:flex-initial flex items-center justify-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition"
            >
              <Plus className="h-4 w-4" />
              <span className="whitespace-nowrap">Thêm dịch vụ</span>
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

      {/* Service Table */}
      {services.length > 0 ? (
        <>
          <ServiceTable
            services={services}
            onEdit={(service) => navigate(`/admin/services/edit/${service.id}`)}
            onDelete={handleDeleteService}
            deleting={deleting}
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
