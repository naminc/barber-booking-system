const dashboardService = require("../services/dashboardService");
const apiResponse = require("../utils/apiResponse");
const asyncHandler = require("../utils/asyncHandler");

exports.getStats = asyncHandler(async (req, res) => {
  const stats = await dashboardService.getDashboardStats();
  return apiResponse.success(
    res,
    stats,
    "Lấy thống kê bảng điều khiển thành công",
    200,
    { ...stats }
  );
});

exports.getRecentAppointments = asyncHandler(async (req, res) => {
  const limit = parseInt(req.query.limit) || 10;
  const appointments = await dashboardService.getRecentAppointments(limit);

  return apiResponse.success(
    res,
    appointments,
    "Lấy danh sách lịch hẹn gần đây thành công",
    200,
    { appointments }
  );
});

exports.getUpcomingAppointments = asyncHandler(async (req, res) => {
  const limit = parseInt(req.query.limit) || 10;
  const appointments = await dashboardService.getUpcomingAppointments(limit);

  return apiResponse.success(
    res,
    appointments,
    "Lấy danh sách lịch hẹn sắp tới thành công",
    200,
    { appointments }
  );
});

exports.getRevenueByMonth = asyncHandler(async (req, res) => {
  const year = parseInt(req.query.year) || new Date().getFullYear();
  const revenue = await dashboardService.getRevenueByMonth(year);

  return apiResponse.success(
    res,
    revenue,
    "Lấy thống kê doanh thu theo tháng thành công",
    200,
    { revenue }
  );
});

exports.getTodayStats = asyncHandler(async (req, res) => {
  const stats = await dashboardService.getTodayStats();
  return apiResponse.success(res, stats, "Lấy thống kê hôm nay thành công", 200, {
    ...stats,
  });
});
