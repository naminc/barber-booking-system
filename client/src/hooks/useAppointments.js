import { useState, useCallback } from "react";
import appointmentsApi from "../api/appointmentsApi";
import {
  getApiErrorMessage,
  unwrapApiList,
  unwrapPaginatedResponse,
} from "../api/apiResponse";

export const useAppointments = () => {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchMyAppointments = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await appointmentsApi.getMyAppointments();
      const data = unwrapApiList(response);

      setAppointments(data);
      return data;
    } catch (err) {
      const errorMessage = getApiErrorMessage(
        err,
        "Không thể tải danh sách lịch hẹn"
      );
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const createAppointment = useCallback(async (data) => {
    try {
      setLoading(true);
      setError(null);
      return await appointmentsApi.createAppointment(data);
    } catch (err) {
      const errorMessage = getApiErrorMessage(
        err,
        "Có lỗi xảy ra khi đặt lịch"
      );
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchAllAppointments = useCallback(async (params = {}) => {
    try {
      setLoading(true);
      setError(null);
      const response = await appointmentsApi.getAllAppointments(params);
      const result = unwrapPaginatedResponse(response);

      setAppointments(result.data);
      return result.pagination
        ? { data: result.data, pagination: result.pagination }
        : { data: result.data };
    } catch (err) {
      const errorMessage = getApiErrorMessage(
        err,
        "Không thể tải danh sách lịch hẹn"
      );
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const updateAppointmentStatus = useCallback(async (id, status) => {
    try {
      const response = await appointmentsApi.updateAppointmentStatus(
        id,
        status
      );

      setAppointments((prevAppointments) =>
        prevAppointments.map((appointment) =>
          appointment.id === id ? { ...appointment, status } : appointment
        )
      );

      return response;
    } catch (err) {
      throw {
        error: getApiErrorMessage(err, "Cập nhật trạng thái thất bại"),
      };
    }
  }, []);

  const deleteAppointment = useCallback(async (id) => {
    try {
      await appointmentsApi.deleteAppointment(id);

      setAppointments((prevAppointments) =>
        prevAppointments.filter((appointment) => appointment.id !== id)
      );

      return { success: true, message: "Xóa lịch hẹn thành công" };
    } catch (err) {
      throw {
        error: getApiErrorMessage(err, "Xóa lịch hẹn thất bại"),
      };
    }
  }, []);

  const updateAppointment = useCallback(async (id, data) => {
    try {
      const response = await appointmentsApi.updateAppointment(id, data);
      const appointmentData = response?.appointment || response?.data || {};

      setAppointments((prevAppointments) =>
        prevAppointments.map((appointment) =>
          appointment.id === id ? { ...appointment, ...appointmentData } : appointment
        )
      );

      return response;
    } catch (err) {
      throw {
        error: getApiErrorMessage(err, "Cập nhật lịch hẹn thất bại"),
      };
    }
  }, []);

  const fetchAppointmentStats = useCallback(async () => {
    return await appointmentsApi.getAppointmentStats();
  }, []);

  const fetchAppointmentsByStaffId = useCallback(async (staffId) => {
    try {
      setLoading(true);
      setError(null);
      const response = await appointmentsApi.getAppointmentsByStaffId(staffId);
      return unwrapApiList(response);
    } catch (err) {
      const errorMessage = getApiErrorMessage(
        err,
        "Không thể tải danh sách lịch hẹn"
      );
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchAppointmentsByDateRange = useCallback(
    async (startDate, endDate) => {
      try {
        setLoading(true);
        setError(null);
        const response = await appointmentsApi.getAppointmentsByDateRange(
          startDate,
          endDate
        );
        return unwrapApiList(response);
      } catch (err) {
        const errorMessage = getApiErrorMessage(
          err,
          "Không thể tải danh sách lịch hẹn"
        );
        setError(errorMessage);
        throw err;
      } finally {
        setLoading(false);
      }
    },
    []
  );

  const cancelAppointment = useCallback(async (id) => {
    try {
      const response = await appointmentsApi.cancelAppointment(id);

      setAppointments((prevAppointments) =>
        prevAppointments.map((appointment) =>
          appointment.id === id
            ? { ...appointment, status: "cancelled" }
            : appointment
        )
      );

      return response;
    } catch (err) {
      throw {
        error: getApiErrorMessage(err, "Hủy lịch hẹn thất bại"),
      };
    }
  }, []);

  return {
    appointments,
    loading,
    error,
    fetchMyAppointments,
    createAppointment,
    fetchAllAppointments,
    updateAppointmentStatus,
    deleteAppointment,
    updateAppointment,
    fetchAppointmentStats,
    fetchAppointmentsByStaffId,
    fetchAppointmentsByDateRange,
    cancelAppointment,
  };
};
