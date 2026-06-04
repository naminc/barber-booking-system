import { useState, useCallback } from "react";
import servicesApi from "../api/servicesApi";
import {
  getApiErrorMessage,
  unwrapApiData,
  unwrapPaginatedResponse,
} from "../api/apiResponse";

export const useServices = () => {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchServices = useCallback(async (params = {}) => {
    try {
      setLoading(true);
      setError(null);
      const response = await servicesApi.getAllServices(params);
      const result = unwrapPaginatedResponse(response, "services");

      setServices(result.data);
      return result.pagination
        ? { data: result.data, pagination: result.pagination }
        : { data: result.data };
    } catch (err) {
      const errorMessage = getApiErrorMessage(
        err,
        "Không thể tải danh sách dịch vụ"
      );
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const deleteService = useCallback(async (serviceId) => {
    try {
      await servicesApi.deleteService(serviceId);
      setServices((prevServices) =>
        prevServices.filter((service) => service.id !== serviceId)
      );
      return { success: true, message: "Xóa dịch vụ thành công" };
    } catch (err) {
      throw {
        error: getApiErrorMessage(err, "Xóa dịch vụ thất bại"),
      };
    }
  }, []);

  const updateService = useCallback(async (serviceId, data) => {
    try {
      const response = await servicesApi.updateService(serviceId, data);
      const serviceData = unwrapApiData(response, "service", {});

      setServices((prevServices) =>
        prevServices.map((service) =>
          service.id === serviceId ? { ...service, ...serviceData } : service
        )
      );

      return response;
    } catch (err) {
      throw {
        error: getApiErrorMessage(err, "Cập nhật dịch vụ thất bại"),
      };
    }
  }, []);

  const toggleServiceStatus = useCallback(async (serviceId, currentStatus) => {
    try {
      const newStatus = currentStatus === "active" ? "inactive" : "active";
      await servicesApi.updateService(serviceId, {
        status: newStatus,
      });

      setServices((prevServices) =>
        prevServices.map((service) =>
          service.id === serviceId ? { ...service, status: newStatus } : service
        )
      );

      return {
        success: true,
        message: `${
          newStatus === "active" ? "Kích hoạt" : "Vô hiệu hóa"
        } dịch vụ thành công`,
        newStatus,
      };
    } catch (err) {
      throw {
        error: getApiErrorMessage(err, "Thay đổi trạng thái thất bại"),
      };
    }
  }, []);

  const createService = useCallback(async (data) => {
    try {
      const response = await servicesApi.createService(data);
      const serviceData = unwrapApiData(response, null, null);

      if (serviceData) {
        setServices((prevServices) => [...prevServices, serviceData]);
      }

      return response;
    } catch (err) {
      throw {
        error: getApiErrorMessage(err, "Tạo dịch vụ thất bại"),
      };
    }
  }, []);

  const filterByStatus = useCallback(
    (status) => {
      if (status === "all") return services;
      return services.filter((service) => service.status === status);
    },
    [services]
  );

  const searchServices = useCallback(
    (searchTerm) => {
      if (!searchTerm) return services;
      const term = searchTerm.toLowerCase();
      return services.filter(
        (service) =>
          service.name?.toLowerCase().includes(term) ||
          service.description?.toLowerCase().includes(term)
      );
    },
    [services]
  );

  return {
    services,
    loading,
    error,
    fetchServices,
    deleteService,
    updateService,
    createService,
    toggleServiceStatus,
    filterByStatus,
    searchServices,
  };
};
