import { useState, useCallback } from "react";
import usersApi from "../api/usersApi";
import {
  getApiErrorMessage,
  unwrapApiData,
  unwrapPaginatedResponse,
} from "../api/apiResponse";

export const useUsers = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchUsers = useCallback(async (params = {}) => {
    try {
      setLoading(true);
      setError(null);
      const response = await usersApi.getAllUsers(params);
      const result = unwrapPaginatedResponse(response, "users");

      setUsers(result.data);
      return result.pagination
        ? { data: result.data, pagination: result.pagination }
        : { data: result.data };
    } catch (err) {
      const errorMessage = getApiErrorMessage(
        err,
        "Không thể tải danh sách người dùng"
      );
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const deleteUser = useCallback(async (userId) => {
    try {
      await usersApi.deleteUser(userId);
      setUsers((prevUsers) => prevUsers.filter((user) => user.id !== userId));
      return { success: true, message: "Xóa người dùng thành công" };
    } catch (err) {
      throw {
        error: getApiErrorMessage(err, "Xóa người dùng thất bại"),
      };
    }
  }, []);

  const updateUser = useCallback(async (userId, data) => {
    try {
      const response = await usersApi.updateUser(userId, data);
      const userData = unwrapApiData(response, "user", {});

      setUsers((prevUsers) =>
        prevUsers.map((user) =>
          user.id === userId ? { ...user, ...userData } : user
        )
      );

      return response;
    } catch (err) {
      throw {
        error: getApiErrorMessage(err, "Cập nhật người dùng thất bại"),
      };
    }
  }, []);

  const toggleUserStatus = useCallback(async (userId, currentStatus) => {
    try {
      const newStatus = currentStatus === "active" ? "inactive" : "active";
      await usersApi.updateUser(userId, { status: newStatus });

      setUsers((prevUsers) =>
        prevUsers.map((user) =>
          user.id === userId ? { ...user, status: newStatus } : user
        )
      );

      return {
        success: true,
        message: `${
          newStatus === "active" ? "Mở khóa" : "Khóa"
        } người dùng thành công`,
        newStatus,
      };
    } catch (err) {
      throw {
        error: getApiErrorMessage(err, "Thay đổi trạng thái thất bại"),
      };
    }
  }, []);

  const createUser = useCallback(async (data) => {
    try {
      const response = await usersApi.createUser(data);
      const userData = unwrapApiData(response, "user", null);

      if (userData) {
        setUsers((prevUsers) => [...prevUsers, userData]);
      }

      return response;
    } catch (err) {
      throw {
        error: getApiErrorMessage(err, "Tạo người dùng thất bại"),
      };
    }
  }, []);

  const filterByRole = useCallback(
    (role) => {
      if (role === "all") return users;
      return users.filter((user) => user.role === role);
    },
    [users]
  );

  const searchUsers = useCallback(
    (searchTerm) => {
      if (!searchTerm) return users;
      const term = searchTerm.toLowerCase();
      return users.filter(
        (user) =>
          user.name?.toLowerCase().includes(term) ||
          user.email?.toLowerCase().includes(term) ||
          user.phone?.includes(term)
      );
    },
    [users]
  );

  return {
    users,
    loading,
    error,
    fetchUsers,
    deleteUser,
    updateUser,
    createUser,
    toggleUserStatus,
    filterByRole,
    searchUsers,
  };
};
