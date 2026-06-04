import { useState, useEffect, useCallback } from "react";
import authApi from "../api/authApi";
import { getApiErrorMessage, unwrapApiData } from "../api/apiResponse";

export const useUserProfile = () => {
  const [userId, setUserId] = useState(null);
  const [userData, setUserData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchProfile = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const response = await authApi.getProfile();
      const user = response?.user || unwrapApiData(response, "user", null);

      if (user) {
        setUserId(user.id);
        setUserData(user);
      } else {
        setError("Không thể tải thông tin người dùng");
      }
    } catch (err) {
      if (err.response?.status === 401) {
        setError(
          "Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại."
        );
      } else if (err.response) {
        setError(
          getApiErrorMessage(err, "Không thể tải thông tin người dùng")
        );
      } else {
        setError(
          "Không thể kết nối đến máy chủ. Vui lòng kiểm tra kết nối mạng."
        );
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchProfile();
  }, [fetchProfile]);

  return {
    userId,
    userData,
    loading,
    error,
    refetch: fetchProfile,
  };
};
