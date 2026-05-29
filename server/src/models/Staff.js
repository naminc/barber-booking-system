const prisma = require("../config/prisma");

const staffSelect = {
  id: true,
  name: true,
  specialization: true,
  phone: true,
  experience: true,
  image: true,
  status: true,
  created_at: true,
  updated_at: true,
};

const Staff = {
  async getAll(options = {}) {
    const {
      page = 1,
      limit = 10,
      sort = "id:desc",
      search = "",
      filter = {},
    } = options;

    const where = {};

    if (search) {
      where.OR = [
        { name: { contains: search } },
        { specialization: { contains: search } },
        { phone: { contains: search } },
      ];
    }

    const validFilterFields = ["status"];
    validFilterFields.forEach((field) => {
      if (filter[field]) {
        where[field] = filter[field];
      }
    });

    const [sortField, sortOrder] = sort.split(":");
    const validSortFields = [
      "id",
      "name",
      "specialization",
      "phone",
      "experience",
      "status",
      "created_at",
      "updated_at",
    ];
    const field = validSortFields.includes(sortField) ? sortField : "id";
    const order = sortOrder?.toUpperCase() === "ASC" ? "asc" : "desc";

    const pageInt = parseInt(page);
    const limitInt = parseInt(limit);
    const offsetInt = (pageInt - 1) * limitInt;

    const [total, rows] = await prisma.$transaction([
      prisma.staff.count({ where }),
      prisma.staff.findMany({
        where,
        select: staffSelect,
        orderBy: { [field]: order },
        skip: offsetInt,
        take: limitInt,
      }),
    ]);

    return {
      data: rows,
      pagination: {
        total,
        page: pageInt,
        limit: limitInt,
        totalPages: Math.ceil(total / limitInt),
      },
    };
  },

  async getAllSimple() {
    return await prisma.staff.findMany({
      select: staffSelect,
    });
  },

  async getById(id) {
    const staffId = Number(id);
    if (!Number.isInteger(staffId)) {
      return undefined;
    }

    return await prisma.staff.findUnique({
      where: { id: staffId },
      select: staffSelect,
    });
  },

  async create({ name, specialization, phone, experience, image, status }) {
    return await prisma.staff.create({
      data: {
        name,
        specialization,
        phone,
        experience,
        image: image || null,
        status: status || "active",
      },
      select: staffSelect,
    });
  },

  async update(id, { name, specialization, phone, experience, image, status }) {
    const staffId = Number(id);
    if (!Number.isInteger(staffId)) {
      return { affectedRows: 0 };
    }

    try {
      await prisma.staff.update({
        where: { id: staffId },
        data: {
          name,
          specialization,
          phone,
          experience,
          image,
          status,
        },
      });
      return { affectedRows: 1 };
    } catch (error) {
      if (error.code === "P2025") {
        return { affectedRows: 0 };
      }
      throw error;
    }
  },

  async delete(id) {
    const staffId = Number(id);
    if (!Number.isInteger(staffId)) {
      return { affectedRows: 0 };
    }

    try {
      await prisma.staff.delete({
        where: { id: staffId },
      });
      return { affectedRows: 1 };
    } catch (error) {
      if (error.code === "P2025") {
        return { affectedRows: 0 };
      }
      throw error;
    }
  },

  async getStaffCount() {
    return await prisma.staff.count();
  },

  async getActiveStaffCount() {
    return await prisma.staff.count({
      where: { status: "active" },
    });
  },
};

module.exports = Staff;
