const Appointment = require("../models/Appointment");
const Staff = require("../models/Staff");
const prisma = require("../config/prisma");

const toAppointmentSummary = (appointment) => ({
  id: appointment.id,
  customer_name: appointment.customer_name,
  appointment_date: appointment.appointment_date,
  status: appointment.status,
  service_name: appointment.services?.name || null,
  staff_name: appointment.staff?.name || null,
  user_name: appointment.users?.name || null,
});

const getDayRange = (date = new Date()) => {
  const datePart = date.toISOString().slice(0, 10);
  const start = new Date(`${datePart}T00:00:00+07:00`);

  return {
    gte: start,
    lt: new Date(start.getTime() + 24 * 60 * 60 * 1000),
  };
};

exports.getDashboardStats = async () => {
  try {
    const [
      totalAppointments,
      completedAppointments,
      totalStaff,
      activeStaff,
      totalServices,
      statusCounts,
    ] = await Promise.all([
      Appointment.getAppointmentCount(),
      prisma.appointments.findMany({
        where: { status: "completed" },
        include: {
          services: {
            select: { price: true },
          },
        },
      }),
      Staff.getStaffCount(),
      Staff.getActiveStaffCount(),
      prisma.services.count(),
      prisma.appointments.groupBy({
        by: ["status"],
        _count: { _all: true },
      }),
    ]);

    const totalRevenue = completedAppointments.reduce(
      (sum, appointment) => sum + Number(appointment.services?.price || 0),
      0
    );

    const statusStats = {
      pending: 0,
      confirmed: 0,
      completed: 0,
      cancelled: 0,
    };

    statusCounts.forEach((row) => {
      statusStats[row.status] = row._count._all;
    });

    return {
      totalAppointments,
      totalRevenue,
      totalStaff,
      activeStaff,
      totalServices,
      statusStats,
    };
  } catch (error) {
    throw error;
  }
};

exports.getRecentAppointments = async (limit = 10) => {
  try {
    const rows = await prisma.appointments.findMany({
      include: {
        services: { select: { name: true } },
        staff: { select: { name: true } },
        users: { select: { name: true } },
      },
      orderBy: { created_at: "desc" },
      take: Number(limit),
    });

    return rows.map(toAppointmentSummary);
  } catch (error) {
    throw error;
  }
};

exports.getUpcomingAppointments = async (limit = 10) => {
  try {
    const rows = await prisma.appointments.findMany({
      where: {
        appointment_date: {
          gte: new Date(),
        },
        status: {
          in: ["pending", "confirmed"],
        },
      },
      include: {
        services: { select: { name: true } },
        staff: { select: { name: true } },
        users: { select: { name: true } },
      },
      orderBy: { appointment_date: "asc" },
      take: Number(limit),
    });

    return rows.map(toAppointmentSummary);
  } catch (error) {
    throw error;
  }
};

exports.getRevenueByMonth = async (year = new Date().getFullYear()) => {
  try {
    const start = new Date(`${year}-01-01T00:00:00+07:00`);
    const end = new Date(`${Number(year) + 1}-01-01T00:00:00+07:00`);

    const rows = await prisma.appointments.findMany({
      where: {
        status: "completed",
        appointment_date: {
          gte: start,
          lt: end,
        },
      },
      include: {
        services: {
          select: { price: true },
        },
      },
    });

    const monthlyData = Array.from({ length: 12 }, (_, i) => ({
      month: i + 1,
      revenue: 0,
      appointment_count: 0,
    }));

    rows.forEach((appointment) => {
      const month = appointment.appointment_date.getMonth();
      monthlyData[month] = {
        month: month + 1,
        revenue:
          monthlyData[month].revenue +
          Number(appointment.services?.price || 0),
        appointment_count: monthlyData[month].appointment_count + 1,
      };
    });

    return monthlyData;
  } catch (error) {
    throw error;
  }
};

exports.getTodayStats = async () => {
  try {
    const todayRange = getDayRange();

    const [todayAppointments, todayRevenueAppointments] = await Promise.all([
      prisma.appointments.groupBy({
        by: ["status"],
        where: {
          appointment_date: todayRange,
        },
        _count: { _all: true },
      }),
      prisma.appointments.findMany({
        where: {
          appointment_date: todayRange,
          status: "completed",
        },
        include: {
          services: {
            select: { price: true },
          },
        },
      }),
    ]);

    const stats = {
      totalAppointments: 0,
      completed: 0,
      confirmed: 0,
      pending: 0,
      revenue: 0,
    };

    todayAppointments.forEach((row) => {
      const count = row._count._all;
      stats.totalAppointments += count;
      if (row.status === "completed") stats.completed = count;
      if (row.status === "confirmed") stats.confirmed = count;
      if (row.status === "pending") stats.pending = count;
    });

    stats.revenue = todayRevenueAppointments.reduce(
      (sum, appointment) => sum + Number(appointment.services?.price || 0),
      0
    );

    return stats;
  } catch (error) {
    throw error;
  }
};
