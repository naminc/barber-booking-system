import { createContext, useContext, useEffect, useState } from "react";
import { getApiErrorMessage, unwrapApiData } from "../api/apiResponse";
import settingsApi from "../api/settingsApi";

const SettingsContext = createContext();

export function SettingsProvider({ children }) {
  const [settings, setSettings] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchSettings = async () => {
    try {
      setLoading(true);
      const response = await settingsApi.getSettings();
      const data = unwrapApiData(response, "settings", {});
      setSettings(data || {});
      setError(null);
    } catch (err) {
      setSettings({});
      setError(null);
    } finally {
      setLoading(false);
    }
  };

  const updateSettings = async (newSettings) => {
    try {
      const response = await settingsApi.updateSettings(newSettings);
      const updated = unwrapApiData(response, "settings", response);
      setSettings(updated);
      return updated;
    } catch (err) {
      const error = new Error(
        getApiErrorMessage(err, "Cập nhật thất bại")
      );
      error.response = err.response;
      throw error;
    }
  };

  const getSetting = (key, defaultValue = null) => {
    return settings?.[key] ?? defaultValue;
  };

  useEffect(() => {
    fetchSettings();
  }, []);

  const value = {
    settings,
    loading,
    error,
    fetchSettings,
    updateSettings,
    getSetting,
  };

  return (
    <SettingsContext.Provider value={value}>
      {children}
    </SettingsContext.Provider>
  );
}

export function useSettingsContext() {
  const context = useContext(SettingsContext);
  if (!context) {
    throw new Error("useSettingsContext must be used within SettingsProvider");
  }
  return context;
}
