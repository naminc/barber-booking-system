import { useState, useCallback } from "react";
import contactsApi from "../api/contactsApi";
import { getApiErrorMessage, unwrapApiList } from "../api/apiResponse";

export const useContacts = () => {
  const [contacts, setContacts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchContacts = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await contactsApi.getAllContacts();
      setContacts(unwrapApiList(response, "contacts"));
    } catch (err) {
      const errorMessage = getApiErrorMessage(
        err,
        "Không thể tải danh sách liên hệ"
      );
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  }, []);

  const deleteContact = async (id) => {
    try {
      const response = await contactsApi.deleteContact(id);
      await fetchContacts();
      return response;
    } catch (err) {
      throw {
        error: getApiErrorMessage(err, "Không thể xóa liên hệ"),
      };
    }
  };

  const updateContactStatus = async (id, status) => {
    try {
      const response = await contactsApi.updateContactStatus(id, status);
      await fetchContacts();
      return response;
    } catch (err) {
      throw {
        error: getApiErrorMessage(err, "Không thể cập nhật trạng thái"),
      };
    }
  };

  return {
    contacts,
    loading,
    error,
    fetchContacts,
    deleteContact,
    updateContactStatus,
  };
};
