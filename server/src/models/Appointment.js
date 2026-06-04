const prisma = require("../config/prisma");
const AppError = require("../utils/AppError");

const appointmentInclude = {
  users: {
    select: {
      name: true,
      email: true,
    },
  },
  services: {
    select: {
      name: true,
      price: true,
      duration: true,
    },
  },
  staff: {
    select: {
      name: true,
      specialization: true,
    },
  },
};

const toNumberOrNull = (value) => {
  if (value === undefined) {
    return undefined;
  }
  if (value === null || value === "") {
    return null;
  }

  const numberValue = Number(value);
  return Number.isInteger(numberValue) ? numberValue : value;
};

const toDateOrNull = (value) => {
  if (value === undefined) {
    return undefined;
  }
  if (value === null || value === "") {
    return null;
  }
  return value instanceof Date ? value : new Date(value);
};

const toAppointmentResponse = (appointment) => {
  if (!appointment) {
    return appointment;
  }

  const { users, services, staff, ...data } = appointment;

  return {
    ...data,
    user_name: users?.name || null,
    user_email: users?.email || null,
    service_name: services?.name || null,
    service_price:
      services?.price === undefined || services?.price === null
        ? null
        : Number(services.price),
    service_duration: services?.duration || null,
    staff_name: staff?.name || null,
    staff_specialization: staff?.specialization || null,
  };
};

const getDatePart = (value) => {
  if (value instanceof Date) {
    return value.toISOString().slice(0, 10);
  }
  return String(value).slice(0, 10);
};

const getDayRange = (value) => {
  const datePart = getDatePart(value);
  const start = new Date(`${datePart}T00:00:00+07:00`);

  return {
    gte: start,
    lt: new Date(start.getTime() + 24 * 60 * 60 * 1000),
  };
};

const getDateFilter = (startDate, endDate) => {
  const filter = {};

  if (startDate) {
    filter.gte = new Date(`${getDatePart(startDate)}T00:00:00+07:00`);
  }

  if (endDate) {
    filter.lt = new Date(
      new Date(`${getDatePart(endDate)}T00:00:00+07:00`).getTime() +
        24 * 60 * 60 * 1000
    );
  }

  return filter;
};

const buildWhere = ({ search = "", filter = {} } = {}) => {
  const where = {};

  if (search) {
    where.OR = [
      { customer_name: { contains: search } },
      { customer_phone: { contains: search } },
      { services: { name: { contains: search } } },
      { staff: { name: { contains: search } } },
    ];
  }

  if (filter.status) {
    where.status = filter.status;
  }
  if (filter.service_id) {
    where.service_id = Number(filter.service_id);
  }
  if (filter.staff_id) {
    where.staff_id = Number(filter.staff_id);
  }
  if (filter.user_id) {
    where.user_id = Number(filter.user_id);
  }
  if (filter.start_date || filter.end_date) {
    where.appointment_date = getDateFilter(filter.start_date, filter.end_date);
  }

  return where;
};

const getOrderBy = (sort = "created_at:desc") => {
  const [sortField, sortOrder] = sort.split(":");
  const order = sortOrder?.toUpperCase() === "ASC" ? "asc" : "desc";

  if (sortField === "service_name") {
    return { services: { name: order } };
  }
  if (sortField === "staff_name") {
    return { staff: { name: order } };
  }

  const validSortFields = [
    "created_at",
    "appointment_date",
    "customer_name",
    "status",
  ];
  const field = validSortFields.includes(sortField) ? sortField : "created_at";
  return { [field]: order };
};

const toAppointmentData = (data) => {
  const appointmentData = {};

  if (data.user_id !== undefined) appointmentData.user_id = toNumberOrNull(data.user_id);
  if (data.customer_name !== undefined) appointmentData.customer_name = data.customer_name;
  if (data.customer_phone !== undefined) appointmentData.customer_phone = data.customer_phone;
  if (data.service_id !== undefined) appointmentData.service_id = toNumberOrNull(data.service_id);
  if (data.staff_id !== undefined) appointmentData.staff_id = toNumberOrNull(data.staff_id);
  if (data.appointment_date !== undefined) {
    appointmentData.appointment_date = toDateOrNull(data.appointment_date);
  }
  if (data.status !== undefined) appointmentData.status = data.status;
  if (data.note !== undefined) appointmentData.note = data.note || null;

  return appointmentData;
};

const parseAppointmentTime = (appointmentDate) => {
  if (typeof appointmentDate === "string" && appointmentDate.includes(" ")) {
    const [datePart, timePart] = appointmentDate.split(" ");
    return new Date(`${datePart}T${timePart}+07:00`);
  }
  return appointmentDate instanceof Date
    ? appointmentDate
    : new Date(appointmentDate);
};

const Appointment = {
  async getAll(options = {}) {
    const {
      page = 1,
      limit = 10,
      sort = "created_at:desc",
      search = "",
      filter = {},
    } = options;

    const where = buildWhere({ search, filter });
    const pageInt = parseInt(page);
    const limitInt = parseInt(limit);
    const offsetInt = (pageInt - 1) * limitInt;

    const [total, rows] = await prisma.$transaction([
      prisma.appointments.count({ where }),
      prisma.appointments.findMany({
        where,
        include: appointmentInclude,
        orderBy: getOrderBy(sort),
        skip: offsetInt,
        take: limitInt,
      }),
    ]);

    return {
      data: rows.map(toAppointmentResponse),
      pagination: {
        total,
        page: pageInt,
        limit: limitInt,
        totalPages: Math.ceil(total / limitInt),
      },
    };
  },

  async getAllSimple() {
    const rows = await prisma.appointments.findMany({
      include: appointmentInclude,
      orderBy: [{ created_at: "desc" }, { appointment_date: "desc" }],
    });
    return rows.map(toAppointmentResponse);
  },

  async getById(id) {
    const appointmentId = Number(id);
    if (!Number.isInteger(appointmentId)) {
      return undefined;
    }

    const appointment = await prisma.appointments.findUnique({
      where: { id: appointmentId },
      include: appointmentInclude,
    });
    return toAppointmentResponse(appointment);
  },

  async getByUserId(userId) {
    const rows = await prisma.appointments.findMany({
      where: { user_id: Number(userId) },
      include: appointmentInclude,
      orderBy: [{ appointment_date: "asc" }, { created_at: "desc" }],
    });

    const now = new Date();
    return rows
      .map(toAppointmentResponse)
      .sort((a, b) => {
        const aFuture = a.appointment_date >= now ? 0 : 1;
        const bFuture = b.appointment_date >= now ? 0 : 1;
        if (aFuture !== bFuture) return aFuture - bFuture;
        return a.appointment_date - b.appointment_date;
      });
  },

  async create(data) {
    const appointment = await prisma.appointments.create({
      data: {
        ...toAppointmentData(data),
        status: data.status || "pending",
        note: data.note || null,
      },
    });
    return { id: appointment.id, ...data };
  },

  async update(id, data) {
    const appointmentId = Number(id);
    if (!Number.isInteger(appointmentId)) {
      return 0;
    }

    const updateData = toAppointmentData(data);
    if (Object.keys(updateData).length === 0) {
      throw new AppError("Không có trường nào để cập nhật", 400);
    }

    try {
      await prisma.appointments.update({
        where: { id: appointmentId },
        data: updateData,
      });
      return 1;
    } catch (error) {
      if (error.code === "P2025") {
        return 0;
      }
      throw error;
    }
  },

  async updateStatus(id, status) {
    return await this.update(id, { status });
  },

  async delete(id) {
    const appointmentId = Number(id);
    if (!Number.isInteger(appointmentId)) {
      return 0;
    }

    try {
      await prisma.appointments.delete({
        where: { id: appointmentId },
      });
      return 1;
    } catch (error) {
      if (error.code === "P2025") {
        return 0;
      }
      throw error;
    }
  },

  async getAppointmentCount() {
    return await prisma.appointments.count();
  },

  async getByStatus(status) {
    const rows = await prisma.appointments.findMany({
      where: { status },
      include: appointmentInclude,
      orderBy: { appointment_date: "asc" },
    });
    return rows.map(toAppointmentResponse);
  },

  async getByDateRange(startDate, endDate) {
    const rows = await prisma.appointments.findMany({
      where: {
        appointment_date: {
          gte: toDateOrNull(startDate),
          lte: toDateOrNull(endDate),
        },
      },
      include: appointmentInclude,
      orderBy: { appointment_date: "asc" },
    });
    return rows.map(toAppointmentResponse);
  },

  async getByStaffId(staffId) {
    const rows = await prisma.appointments.findMany({
      where: { staff_id: Number(staffId) },
      include: appointmentInclude,
      orderBy: { appointment_date: "desc" },
    });
    return rows.map(toAppointmentResponse);
  },

  async checkTimeConflict(
    staffId,
    appointmentDate,
    serviceId,
    excludeId = null
  ) {
    const newService = await prisma.services.findUnique({
      where: { id: Number(serviceId) },
      select: { duration: true },
    });
    const newServiceDuration = newService?.duration || 60;

    const appointmentTime = parseAppointmentTime(appointmentDate);
    const newAppointmentEnd = new Date(
      appointmentTime.getTime() + newServiceDuration * 60 * 1000
    );
    const dayRange = getDayRange(appointmentDate);

    const where = {
      staff_id: Number(staffId),
      appointment_date: dayRange,
      status: {
        notIn: ["cancelled", "completed"],
      },
    };

    if (excludeId) {
      where.id = { not: Number(excludeId) };
    }

    const existingAppointments = await prisma.appointments.findMany({
      where,
      include: {
        services: {
          select: {
            duration: true,
          },
        },
      },
    });

    for (const existing of existingAppointments) {
      const existingStart = parseAppointmentTime(existing.appointment_date);
      const existingDuration = existing.services?.duration || 60;
      const existingEnd = new Date(
        existingStart.getTime() + existingDuration * 60 * 1000
      );

      if (appointmentTime < existingEnd && existingStart < newAppointmentEnd) {
        return true;
      }
    }

    return false;
  },
};

module.exports = Appointment;
