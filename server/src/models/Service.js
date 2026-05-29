const prisma = require("../config/prisma");

const toServiceResponse = (service) => {
  if (!service) {
    return service;
  }

  return {
    ...service,
    price: service.price === null ? null : Number(service.price),
  };
};

const Service = {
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
        { description: { contains: search } },
      ];
    }

    if (filter.status) {
      where.status = filter.status;
    }

    const [sortField, sortOrder] = sort.split(":");
    const validSortFields = {
      id: "id",
      name: "name",
      price: "price",
      duration: "duration",
      status: "status",
    };

    const orderByField = validSortFields[sortField] || "id";
    const orderByDirection =
      sortOrder?.toUpperCase() === "ASC" ? "asc" : "desc";

    const pageInt = parseInt(page);
    const limitInt = parseInt(limit);
    const offsetInt = (pageInt - 1) * limitInt;

    const [total, rows] = await prisma.$transaction([
      prisma.services.count({ where }),
      prisma.services.findMany({
        where,
        orderBy: { [orderByField]: orderByDirection },
        skip: offsetInt,
        take: limitInt,
      }),
    ]);

    return {
      data: rows.map(toServiceResponse),
      pagination: {
        total,
        page: pageInt,
        limit: limitInt,
        totalPages: Math.ceil(total / limitInt),
      },
    };
  },

  async getAllSimple() {
    const rows = await prisma.services.findMany();
    return rows.map(toServiceResponse);
  },

  async getById(id) {
    const serviceId = Number(id);
    if (!Number.isInteger(serviceId)) {
      return undefined;
    }

    const service = await prisma.services.findUnique({
      where: { id: serviceId },
    });
    return toServiceResponse(service);
  },

  async create(data) {
    const service = await prisma.services.create({
      data,
    });
    return toServiceResponse(service);
  },

  async update(id, data) {
    const serviceId = Number(id);
    if (!Number.isInteger(serviceId)) {
      return 0;
    }

    try {
      await prisma.services.update({
        where: { id: serviceId },
        data,
      });
      return 1;
    } catch (error) {
      if (error.code === "P2025") {
        return 0;
      }
      throw error;
    }
  },

  async delete(id) {
    const serviceId = Number(id);
    if (!Number.isInteger(serviceId)) {
      return 0;
    }

    try {
      await prisma.services.delete({
        where: { id: serviceId },
      });
      return 1;
    } catch (error) {
      if (error.code === "P2025") {
        return 0;
      }
      throw error;
    }
  },
};

module.exports = Service;
