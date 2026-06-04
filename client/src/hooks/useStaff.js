import { useState, useCallback } from "react";
import staffApi from "../api/staffApi";
import {
  getApiErrorMessage,
  unwrapApiData,
  unwrapPaginatedResponse,
} from "../api/apiResponse";

export const useStaff = () => {
  const [staff, setStaff] = useState([]);
  const [stats, setStats] = useState({ total: 0, active: 0, inactive: 0 });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchStaff = useCallback(async (params = {}) => {
    try {
      setLoading(true);
      setError(null);
      const response = await staffApi.getAllStaff(params);
      const result = unwrapPaginatedResponse(response, "staff");

      setStaff(result.data);
      return result.pagination
        ? { data: result.data, pagination: result.pagination }
        : { data: result.data };
    } catch (err) {
      const errorMessage = getApiErrorMessage(
        err,
        "Không thể tải danh sách thợ"
      );
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchStaffStats = useCallback(async () => {
    try {
      const response = await staffApi.getStaffStats();
      const data = unwrapApiData(response, null, {
        total: 0,
        active: 0,
        inactive: 0,
      });

      setStats(
        data && typeof data === "object"
          ? data
          : { total: 0, active: 0, inactive: 0 }
      );
    } catch (err) {
      // Silent fail
    }
  }, []);

  const createStaff = async (data) => {
    try {
      const response = await staffApi.createStaff(data);
      await fetchStaff();
      await fetchStaffStats();
      return response;
    } catch (err) {
      throw {
        error: getApiErrorMessage(err, "Không thể tạo thợ mới"),
      };
    }
  };

  const updateStaff = async (id, data) => {
    try {
      const response = await staffApi.updateStaff(id, data);
      await fetchStaff();
      await fetchStaffStats();
      return response;
    } catch (err) {
      throw {
        error: getApiErrorMessage(err, "Không thể cập nhật thông tin thợ"),
      };
    }
  };

  const deleteStaff = async (id) => {
    try {
      const response = await staffApi.deleteStaff(id);
      await fetchStaff();
      await fetchStaffStats();
      return response;
    } catch (err) {
      throw {
        error: getApiErrorMessage(err, "Không thể xóa thợ"),
      };
    }
  };

  const toggleStaffStatus = async (id, currentStatus) => {
    const newStatus = currentStatus === "active" ? "inactive" : "active";

    try {
      const staffMember = staff.find((member) => member.id === id);
      if (!staffMember) throw { error: "Staff not found" };

      const updateData = {
        name: staffMember.name,
        specialization: staffMember.specialization,
        phone: staffMember.phone,
        experience: staffMember.experience || "",
        image: staffMember.image || "",
        status: newStatus,
      };

      const response = await staffApi.updateStaff(id, updateData);
      await fetchStaff();
      await fetchStaffStats();
      return response;
    } catch (err) {
      throw {
        error: getApiErrorMessage(err, "Không thể thay đổi trạng thái"),
      };
    }
  };

  return {
    staff,
    stats,
    loading,
    error,
    fetchStaff,
    createStaff,
    updateStaff,
    deleteStaff,
    toggleStaffStatus,
  };
};
