const prisma = require("../config/prisma");

const publicUserSelect = {
  id: true,
  name: true,
  email: true,
  phone: true,
  role: true,
  status: true,
  created_at: true,
  updated_at: true,
};

const profileUserSelect = {
  id: true,
  name: true,
  email: true,
  phone: true,
  role: true,
  status: true,
};

const authUserSelect = {
  id: true,
  name: true,
  email: true,
  phone: true,
  password: true,
  role: true,
  status: true,
};

const User = {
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
        { email: { contains: search } },
        { phone: { contains: search } },
      ];
    }

    const validFilterFields = ["role", "status"];
    validFilterFields.forEach((field) => {
      if (filter[field]) {
        where[field] = filter[field];
      }
    });

    const [sortField, sortOrder] = sort.split(":");
    const validSortFields = [
      "id",
      "name",
      "email",
      "phone",
      "role",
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
      prisma.users.count({ where }),
      prisma.users.findMany({
        where,
        select: publicUserSelect,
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
    return await prisma.users.findMany({
      select: publicUserSelect,
    });
  },

  async findByEmail(email) {
    return await prisma.users.findUnique({
      where: { email },
      select: authUserSelect,
    });
  },

  async findByPhone(phone) {
    return await prisma.users.findFirst({
      where: { phone },
      select: profileUserSelect,
    });
  },

  async create({
    name,
    email,
    password,
    role,
    phone = null,
    status = "active",
  }) {
    return await prisma.users.create({
      data: {
        name,
        email,
        password,
        role,
        phone,
        status,
      },
      select: profileUserSelect,
    });
  },

  async delete(id) {
    const userId = Number(id);
    if (!Number.isInteger(userId)) {
      return 0;
    }

    try {
      await prisma.users.delete({
        where: { id: userId },
      });
      return 1;
    } catch (error) {
      if (error.code === "P2025") {
        return 0;
      }
      throw error;
    }
  },

  async findById(id) {
    const userId = Number(id);
    if (!Number.isInteger(userId)) {
      return undefined;
    }

    return await prisma.users.findUnique({
      where: { id: userId },
      select: profileUserSelect,
    });
  },

  async update(id, data) {
    const userId = Number(id);
    if (!Number.isInteger(userId)) {
      return undefined;
    }

    const allowedFields = [
      "name",
      "email",
      "phone",
      "role",
      "status",
      "password",
    ];
    const updateData = {};

    Object.keys(data).forEach((field) => {
      if (allowedFields.includes(field)) {
        updateData[field] = data[field];
      }
    });

    if (Object.keys(updateData).length === 0) {
      return await this.findById(userId);
    }

    try {
      await prisma.users.update({
        where: { id: userId },
        data: updateData,
      });
      return await this.findById(userId);
    } catch (error) {
      if (error.code === "P2025") {
        return undefined;
      }
      throw error;
    }
  },
};

module.exports = User;
