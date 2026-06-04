import axiosClient from "./axiosClient";

const unwrapData = (response) => response?.data || response;

const dashboardApi = {
  getStats: async () => {
    const response = await axiosClient.get("/dashboard/stats");
    return unwrapData(response);
  },

  getRecentAppointments: async (limit = 10) => {
    const response = await axiosClient.get(
      `/dashboard/recent-appointments?limit=${limit}`
    );
    return unwrapData(response);
  },

  getRevenueByMonth: async (year) => {
    const url = year
      ? `/dashboard/revenue-by-month?year=${year}`
      : "/dashboard/revenue-by-month";
    const response = await axiosClient.get(url);
    return unwrapData(response);
  },

  getTodayStats: async () => {
    const response = await axiosClient.get("/dashboard/today");
    return unwrapData(response);
  },

  getUpcomingAppointments: async (limit = 10) => {
    const response = await axiosClient.get(
      `/dashboard/upcoming-appointments?limit=${limit}`
    );
    return unwrapData(response);
  },
};

export default dashboardApi;
