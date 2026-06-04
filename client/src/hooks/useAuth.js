import { useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import authApi from "../api/authApi";
import { getApiErrorMessage, unwrapApiData } from "../api/apiResponse";

const getAuthPayload = (response) => {
  const data = unwrapApiData(response, null, {});

  return {
    user: response?.user || data?.user,
    token: response?.token || data?.token,
  };
};

export const useAuth = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  const login = useCallback(async (credentials) => {
    const { email, password } = credentials;

    if (!email) {
      throw { error: "Trường email không được để trống." };
    }
    if (!password) {
      throw { error: "Trường mật khẩu không được để trống." };
    }

    try {
      setLoading(true);
      const response = await authApi.login({ email, password });
      const { user, token } = getAuthPayload(response);

      if (token) {
        localStorage.setItem("token", token);
        localStorage.setItem("user", JSON.stringify(user));
        return { success: true, user };
      }

      throw { error: "Đăng nhập thất bại, vui lòng thử lại." };
    } catch (err) {
      throw {
        error: getApiErrorMessage(
          err,
          "Có lỗi xảy ra, vui lòng thử lại."
        ),
      };
    } finally {
      setLoading(false);
    }
  }, []);

  const register = useCallback(async (userData) => {
    const { name, email, password } = userData;

    if (!name) {
      throw { error: "Trường họ tên không được để trống." };
    }
    if (!email) {
      throw { error: "Trường email không được để trống." };
    }
    if (!password) {
      throw { error: "Trường mật khẩu không được để trống." };
    }

    try {
      setLoading(true);
      const response = await authApi.register({ name, email, password });
      const { user, token } = getAuthPayload(response);

      if (token) {
        localStorage.setItem("token", token);
        localStorage.setItem("user", JSON.stringify(user));
        return { success: true, user };
      }

      throw { error: "Đăng ký thất bại, vui lòng thử lại." };
    } catch (err) {
      throw {
        error: getApiErrorMessage(
          err,
          "Có lỗi xảy ra, vui lòng thử lại."
        ),
      };
    } finally {
      setLoading(false);
    }
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  }, [navigate]);

  const isAuthenticated = useCallback(() => {
    const token = localStorage.getItem("token");
    return !!token;
  }, []);

  const getCurrentUser = useCallback(() => {
    const userStr = localStorage.getItem("user");
    return userStr ? JSON.parse(userStr) : null;
  }, []);

  return {
    loading,
    login,
    register,
    logout,
    isAuthenticated,
    getCurrentUser,
  };
};
