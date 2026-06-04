const appointmentService = require("../services/appointmentService");
const apiResponse = require("../utils/apiResponse");
const asyncHandler = require("../utils/asyncHandler");

const getQueryOptions = (query) => {
  const { page = 1, limit = 10, sort = "created_at:desc", search = "" } = query;
  const filter = {};

  Object.keys(query).forEach((key) => {
    const match = key.match(/^filter\[(.+)\]$/);
    if (match) {
      filter[match[1]] = query[key];
    }
  });

  return {
    page: parseInt(page, 10),
    limit: parseInt(limit, 10),
    sort,
    search,
    filter,
  };
};

const parseAppointmentTime = (appointmentDate) => {
  if (typeof appointmentDate === "string" && appointmentDate.includes(" ")) {
    return new Date(appointmentDate.replace(" ", "T"));
  }

  return new Date(appointmentDate);
};

const isAdmin = (req) => req.user?.role === "admin";

const isAppointmentOwner = (req, appointment) => {
  return Number(appointment.user_id) === Number(req.user?.id);
};

const canManageAppointment = (req, appointment) => {
  return isAdmin(req) || isAppointmentOwner(req, appointment);
};

exports.getAll = asyncHandler(async (req, res) => {
  const result = await appointmentService.getAllAppointments(
    getQueryOptions(req.query)
  );

  if (result?.pagination) {
    return apiResponse.paginated(
      res,
      result.data,
      result.pagination,
      "Lấy danh sách lịch hẹn thành công"
    );
  }

  return apiResponse.success(
    res,
    result,
    "Lấy danh sách lịch hẹn thành công"
  );
});

exports.getById = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const appointment = await appointmentService.getAppointmentById(id);

  if (!appointment) {
    return apiResponse.notFound(res, "Lịch hẹn không tồn tại");
  }

  if (!canManageAppointment(req, appointment)) {
    return apiResponse.forbidden(
      res,
      "Bạn không có quyền xem lịch hẹn này"
    );
  }

  return apiResponse.success(
    res,
    appointment,
    "Lấy thông tin lịch hẹn thành công"
  );
});

exports.getMyAppointments = asyncHandler(async (req, res) => {
  const appointments = await appointmentService.getAppointmentsByUserId(
    req.user.id
  );

  return apiResponse.success(
    res,
    appointments,
    "Lấy lịch hẹn của người dùng thành công"
  );
});

exports.getByUserId = asyncHandler(async (req, res) => {
  const { userId } = req.params;
  const appointments = await appointmentService.getAppointmentsByUserId(userId);

  return apiResponse.success(
    res,
    appointments,
    "Lấy lịch hẹn theo người dùng thành công"
  );
});

exports.getByStatus = asyncHandler(async (req, res) => {
  const { status } = req.params;
  const appointments = await appointmentService.getAppointmentsByStatus(status);

  return apiResponse.success(
    res,
    appointments,
    "Lấy lịch hẹn theo trạng thái thành công"
  );
});

exports.getByStaffId = asyncHandler(async (req, res) => {
  const { staffId } = req.params;
  const appointments = await appointmentService.getAppointmentsByStaffId(
    staffId
  );

  return apiResponse.success(
    res,
    appointments,
    "Lấy lịch hẹn theo thợ thành công"
  );
});

exports.getByDateRange = asyncHandler(async (req, res) => {
  const { startDate, endDate } = req.query;

  if (!startDate || !endDate) {
    return apiResponse.validationError(
      res,
      "Ngày bắt đầu và ngày kết thúc là bắt buộc"
    );
  }

  const appointments = await appointmentService.getAppointmentsByDateRange(
    startDate,
    endDate
  );

  return apiResponse.success(
    res,
    appointments,
    "Lấy lịch hẹn theo khoảng thời gian thành công"
  );
});

exports.create = asyncHandler(async (req, res) => {
  const {
    user_id,
    customer_name,
    customer_phone,
    service_id,
    staff_id,
    appointment_date,
    status,
    note,
  } = req.body;

  if (
    !customer_name ||
    !customer_phone ||
    !service_id ||
    !staff_id ||
    !appointment_date
  ) {
    return apiResponse.validationError(
      res,
      "Vui lòng điền đầy đủ thông tin: tên, số điện thoại, dịch vụ, barber và thời gian"
    );
  }

  const appointmentTime = parseAppointmentTime(appointment_date);

  if (appointmentTime <= new Date()) {
    return apiResponse.validationError(
      res,
      "Không thể đặt lịch trong quá khứ hoặc thời gian hiện tại"
    );
  }

  const hasConflict = await appointmentService.checkTimeConflict(
    staff_id,
    appointment_date,
    service_id
  );

  if (hasConflict) {
    return apiResponse.conflict(
      res,
      "Thời gian này đã có người đặt. Vui lòng chọn thời gian khác."
    );
  }

  const finalUserId =
    isAdmin(req) && user_id !== undefined ? user_id : req.user?.id || null;
  const appointmentData = {
    user_id: finalUserId,
    customer_name,
    customer_phone,
    service_id,
    staff_id,
    appointment_date,
    status: status && isAdmin(req) ? status : "pending",
    note,
  };

  const result = await appointmentService.createAppointment(appointmentData);

  return apiResponse.created(
    res,
    result,
    "Đặt lịch thành công! Chúng tôi sẽ liên hệ để xác nhận sớm nhất có thể."
  );
});

exports.update = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const appointment = await appointmentService.getAppointmentById(id);

  if (!appointment) {
    return apiResponse.notFound(res, "Lịch hẹn không tồn tại");
  }

  if (!canManageAppointment(req, appointment)) {
    return apiResponse.forbidden(
      res,
      "Bạn không có quyền cập nhật lịch hẹn này"
    );
  }

  const updateData = {};
  const allowedFields = [
    "customer_name",
    "customer_phone",
    "service_id",
    "staff_id",
    "appointment_date",
    "note",
    "status",
  ];

  allowedFields.forEach((field) => {
    if (req.body[field] !== undefined) {
      updateData[field] = req.body[field];
    }
  });

  if (updateData.appointment_date || updateData.staff_id) {
    const checkDate = updateData.appointment_date || appointment.appointment_date;
    const checkStaffId = updateData.staff_id || appointment.staff_id;

    if (updateData.appointment_date) {
      const appointmentTime = parseAppointmentTime(updateData.appointment_date);

      if (appointmentTime <= new Date()) {
        return apiResponse.validationError(
          res,
          "Không thể đặt lịch trong quá khứ hoặc thời gian hiện tại"
        );
      }
    }

    const checkServiceId = updateData.service_id || appointment.service_id;
    const hasConflict = await appointmentService.checkTimeConflict(
      checkStaffId,
      checkDate,
      checkServiceId,
      id
    );

    if (hasConflict) {
      return apiResponse.conflict(
        res,
        "Thời gian này đã có người đặt. Vui lòng chọn thời gian khác."
      );
    }
  }

  const result = await appointmentService.updateAppointment(id, updateData);

  return apiResponse.success(
    res,
    result,
    "Cập nhật lịch hẹn thành công",
    200,
    { appointment: result }
  );
});

exports.updateStatus = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { status } = req.body;

  if (
    !status ||
    !["pending", "confirmed", "completed", "cancelled"].includes(status)
  ) {
    return apiResponse.validationError(res, "Trạng thái không hợp lệ");
  }

  const appointment = await appointmentService.getAppointmentById(id);

  if (!appointment) {
    return apiResponse.notFound(res, "Lịch hẹn không tồn tại");
  }

  const result = await appointmentService.updateAppointmentStatus(id, status);

  return apiResponse.success(
    res,
    result,
    "Cập nhật trạng thái thành công",
    200,
    { appointment: result }
  );
});

exports.delete = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const appointment = await appointmentService.getAppointmentById(id);

  if (!appointment) {
    return apiResponse.notFound(res, "Lịch hẹn không tồn tại");
  }

  if (!canManageAppointment(req, appointment)) {
    return apiResponse.forbidden(
      res,
      "Bạn không có quyền xóa lịch hẹn này"
    );
  }

  await appointmentService.deleteAppointment(id);
  return apiResponse.deleted(res, "Xóa lịch hẹn thành công");
});

exports.cancel = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const appointment = await appointmentService.getAppointmentById(id);

  if (!appointment) {
    return apiResponse.notFound(res, "Lịch hẹn không tồn tại");
  }

  if (!isAppointmentOwner(req, appointment)) {
    return apiResponse.forbidden(
      res,
      "Bạn không có quyền hủy lịch hẹn này"
    );
  }

  if (appointment.status === "cancelled") {
    return apiResponse.validationError(res, "Lịch hẹn này đã được hủy");
  }

  if (appointment.status === "completed") {
    return apiResponse.validationError(
      res,
      "Không thể hủy lịch hẹn đã hoàn thành"
    );
  }

  const appointmentTime = parseAppointmentTime(appointment.appointment_date);

  if (appointmentTime <= new Date()) {
    return apiResponse.validationError(
      res,
      "Không thể hủy lịch hẹn đã qua thời gian"
    );
  }

  const oneHourInMs = 60 * 60 * 1000;

  if (appointmentTime - new Date() < oneHourInMs) {
    return apiResponse.validationError(
      res,
      "Chỉ có thể hủy lịch hẹn trước 1 giờ"
    );
  }

  const result = await appointmentService.updateAppointmentStatus(
    id,
    "cancelled"
  );

  return apiResponse.success(
    res,
    result,
    "Hủy lịch hẹn thành công",
    200,
    { appointment: result }
  );
});

exports.getStats = asyncHandler(async (req, res) => {
  const total = await appointmentService.getAppointmentCount();
  const pending = await appointmentService.getAppointmentsByStatus("pending");
  const confirmed = await appointmentService.getAppointmentsByStatus(
    "confirmed"
  );
  const completed = await appointmentService.getAppointmentsByStatus(
    "completed"
  );
  const cancelled = await appointmentService.getAppointmentsByStatus(
    "cancelled"
  );

  return apiResponse.success(
    res,
    {
      total,
      pending: pending.length,
      confirmed: confirmed.length,
      completed: completed.length,
      cancelled: cancelled.length,
    },
    "Lấy thống kê lịch hẹn thành công"
  );
});
