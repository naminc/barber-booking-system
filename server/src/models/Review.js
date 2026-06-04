const prisma = require("../config/prisma");

const reviewInclude = {
  users: {
    select: {
      name: true,
      email: true,
    },
  },
  services: {
    select: {
      name: true,
    },
  },
  staff: {
    select: {
      name: true,
    },
  },
};

const toReviewResponse = (review) => {
  if (!review) {
    return review;
  }

  const { users, services, staff, ...data } = review;

  return {
    ...data,
    user_name: users?.name || null,
    user_email: users?.email || null,
    service_name: services?.name || null,
    staff_name: staff?.name || null,
  };
};

const toIntOrNull = (value) => {
  if (value === undefined) {
    return undefined;
  }
  if (value === null || value === "") {
    return null;
  }

  const numberValue = Number(value);
  return Number.isInteger(numberValue) ? numberValue : value;
};

const buildWhere = ({ search = "", filter = {} } = {}) => {
  const where = {};

  if (search) {
    where.OR = [
      { users: { name: { contains: search } } },
      { staff: { name: { contains: search } } },
      { services: { name: { contains: search } } },
      { comment: { contains: search } },
    ];
  }

  if (filter.status) {
    where.status = filter.status;
  }

  if (filter.rating) {
    where.rating = Number(filter.rating);
  }

  return where;
};

const getOrderBy = (sort = "created_at:desc") => {
  const [sortField, sortOrder] = sort.split(":");
  const order = sortOrder === "asc" ? "asc" : "desc";

  if (sortField === "user_name") {
    return { users: { name: order } };
  }
  if (sortField === "staff_name") {
    return { staff: { name: order } };
  }
  if (sortField === "service_name") {
    return { services: { name: order } };
  }

  const validSortFields = ["rating", "status", "created_at", "updated_at"];
  const field = validSortFields.includes(sortField) ? sortField : "created_at";
  return { [field]: order };
};

const Review = {
  async create(data) {
    const review = await prisma.reviews.create({
      data: {
        user_id: toIntOrNull(data.user_id),
        service_id: toIntOrNull(data.service_id),
        staff_id: toIntOrNull(data.staff_id),
        rating: toIntOrNull(data.rating),
        comment: data.comment,
        experience: data.experience,
        status: data.status || "pending",
      },
    });

    return review.id;
  },

  async getAll(options = {}) {
    const {
      page = 1,
      limit = 10,
      search = "",
      sort = "created_at:desc",
      filter = {},
    } = options;

    const where = buildWhere({ search, filter });
    const pageInt = parseInt(page);
    const limitInt = parseInt(limit);
    const offsetInt = (pageInt - 1) * limitInt;

    const [total, rows] = await prisma.$transaction([
      prisma.reviews.count({ where }),
      prisma.reviews.findMany({
        where,
        include: reviewInclude,
        orderBy: getOrderBy(sort),
        skip: offsetInt,
        take: limitInt,
      }),
    ]);

    return {
      data: rows.map(toReviewResponse),
      pagination: {
        total,
        page: pageInt,
        limit: limitInt,
        totalPages: Math.ceil(total / limitInt),
      },
    };
  },

  async getAllSimple() {
    const rows = await prisma.reviews.findMany({
      include: reviewInclude,
      orderBy: { created_at: "desc" },
    });
    return rows.map(toReviewResponse);
  },

  async getById(id) {
    const reviewId = Number(id);
    if (!Number.isInteger(reviewId)) {
      return undefined;
    }

    const review = await prisma.reviews.findUnique({
      where: { id: reviewId },
      include: reviewInclude,
    });
    return toReviewResponse(review);
  },

  async update(id, data) {
    const reviewId = Number(id);
    if (!Number.isInteger(reviewId)) {
      return undefined;
    }

    const updateData = {};
    if (data.rating !== undefined) updateData.rating = toIntOrNull(data.rating);
    if (data.comment !== undefined) updateData.comment = data.comment;
    if (data.experience !== undefined) updateData.experience = data.experience;
    if (data.status !== undefined) updateData.status = data.status;

    try {
      await prisma.reviews.update({
        where: { id: reviewId },
        data: updateData,
      });
      return await this.getById(reviewId);
    } catch (error) {
      if (error.code === "P2025") {
        return undefined;
      }
      throw error;
    }
  },

  async delete(id) {
    const reviewId = Number(id);
    if (!Number.isInteger(reviewId)) {
      return 0;
    }

    try {
      await prisma.reviews.delete({
        where: { id: reviewId },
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

  async getByService(serviceId, options = {}) {
    const rows = await prisma.reviews.findMany({
      where: {
        service_id: Number(serviceId),
        ...(options.onlyApproved ? { status: "approved" } : {}),
      },
      include: reviewInclude,
      orderBy: { created_at: "desc" },
    });
    return rows.map(toReviewResponse);
  },

  async getByStaff(staffId, options = {}) {
    const rows = await prisma.reviews.findMany({
      where: {
        staff_id: Number(staffId),
        ...(options.onlyApproved ? { status: "approved" } : {}),
      },
      include: reviewInclude,
      orderBy: { created_at: "desc" },
    });
    return rows.map(toReviewResponse);
  },

  async getByUser(userId) {
    const rows = await prisma.reviews.findMany({
      where: { user_id: Number(userId) },
      include: reviewInclude,
      orderBy: { created_at: "desc" },
    });
    return rows.map(toReviewResponse);
  },
};

module.exports = Review;
