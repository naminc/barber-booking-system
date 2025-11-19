const db = require("../config/db");

const Review = {
  async create(data) {
    const [result] = await db.query("INSERT INTO reviews SET ?", [data]);
    return result.insertId;
  },

  // Paginated version with search, filter, sort
  async getAll(options = {}) {
    const {
      page = 1,
      limit = 10,
      search = "",
      sort = "created_at:desc",
      filter = {},
    } = options;

    // Parse sort
    const [sortField, sortOrder] = sort.split(":");
    const validSortFields = [
      "rating",
      "status",
      "created_at",
      "updated_at",
      "user_name",
      "staff_name",
      "service_name",
    ];
    const field = validSortFields.includes(sortField)
      ? sortField
      : "created_at";
    const order = sortOrder === "asc" ? "ASC" : "DESC";

    // Build WHERE conditions
    let whereConditions = [];
    let queryParams = [];

    // Search
    if (search) {
      whereConditions.push(
        "(u.name LIKE ? OR st.name LIKE ? OR s.name LIKE ? OR r.comment LIKE ?)"
      );
      const searchPattern = `%${search}%`;
      queryParams.push(
        searchPattern,
        searchPattern,
        searchPattern,
        searchPattern
      );
    }

    // Filters
    if (filter.status) {
      whereConditions.push("r.status = ?");
      queryParams.push(filter.status);
    }
    if (filter.rating) {
      whereConditions.push("r.rating = ?");
      queryParams.push(filter.rating);
    }

    const whereClause =
      whereConditions.length > 0
        ? `WHERE ${whereConditions.join(" AND ")}`
        : "";

    // Get total count
    const countQuery = `
      SELECT COUNT(*) as total
      FROM reviews r
      LEFT JOIN users u ON r.user_id = u.id
      LEFT JOIN services s ON r.service_id = s.id
      LEFT JOIN staff st ON r.staff_id = st.id
      ${whereClause}
    `;
    const [countResult] = await db.query(countQuery, queryParams);
    const total = countResult[0].total;

    // Get paginated data
    const offset = (page - 1) * limit;
    const limitInt = parseInt(limit);
    const offsetInt = parseInt(offset);

    const dataQuery = `
      SELECT 
        r.*,
        u.name as user_name,
        u.email as user_email,
        s.name as service_name,
        st.name as staff_name
      FROM reviews r
      LEFT JOIN users u ON r.user_id = u.id
      LEFT JOIN services s ON r.service_id = s.id
      LEFT JOIN staff st ON r.staff_id = st.id
      ${whereClause}
      ORDER BY ${
        field === "user_name"
          ? "u.name"
          : field === "staff_name"
          ? "st.name"
          : field === "service_name"
          ? "s.name"
          : `r.${field}`
      } ${order}
      LIMIT ${limitInt} OFFSET ${offsetInt}
    `;
    const [rows] = await db.query(dataQuery, queryParams);

    return {
      data: rows,
      pagination: {
        total,
        page: parseInt(page),
        limit: parseInt(limit),
        totalPages: Math.ceil(total / limit),
      },
    };
  },

  // Simple version for backward compatibility
  async getAllSimple() {
    const [rows] = await db.query(`
      SELECT 
        r.*,
        u.name as user_name,
        u.email as user_email,
        s.name as service_name,
        st.name as staff_name
      FROM reviews r
      LEFT JOIN users u ON r.user_id = u.id
      LEFT JOIN services s ON r.service_id = s.id
      LEFT JOIN staff st ON r.staff_id = st.id
      ORDER BY r.created_at DESC
    `);
    return rows;
  },

  async getById(id) {
    const [rows] = await db.query(
      `
      SELECT 
        r.*,
        u.name as user_name,
        u.email as user_email,
        s.name as service_name,
        st.name as staff_name
      FROM reviews r
      LEFT JOIN users u ON r.user_id = u.id
      LEFT JOIN services s ON r.service_id = s.id
      LEFT JOIN staff st ON r.staff_id = st.id
      WHERE r.id = ?
    `,
      [id]
    );
    return rows[0];
  },

  async update(id, data) {
    await db.query("UPDATE reviews SET ?, updated_at = NOW() WHERE id = ?", [
      data,
      id,
    ]);
    return await this.getById(id);
  },

  async delete(id) {
    const [result] = await db.query("DELETE FROM reviews WHERE id = ?", [id]);
    return result.affectedRows;
  },

  async updateStatus(id, status) {
    await db.query(
      "UPDATE reviews SET status = ?, updated_at = NOW() WHERE id = ?",
      [status, id]
    );
    return await this.getById(id);
  },

  async getByService(serviceId) {
    const [rows] = await db.query(
      `
      SELECT 
        r.*,
        u.name as user_name,
        u.email as user_email,
        s.name as service_name,
        st.name as staff_name
      FROM reviews r
      LEFT JOIN users u ON r.user_id = u.id
      LEFT JOIN services s ON r.service_id = s.id
      LEFT JOIN staff st ON r.staff_id = st.id
      WHERE r.service_id = ?
      ORDER BY r.created_at DESC
    `,
      [serviceId]
    );
    return rows;
  },

  async getByStaff(staffId) {
    const [rows] = await db.query(
      `
      SELECT 
        r.*,
        u.name as user_name,
        u.email as user_email,
        s.name as service_name,
        st.name as staff_name
      FROM reviews r
      LEFT JOIN users u ON r.user_id = u.id
      LEFT JOIN services s ON r.service_id = s.id
      LEFT JOIN staff st ON r.staff_id = st.id
      WHERE r.staff_id = ?
      ORDER BY r.created_at DESC
    `,
      [staffId]
    );
    return rows;
  },

  async getByUser(userId) {
    const [rows] = await db.query(
      `
      SELECT 
        r.*,
        u.name as user_name,
        u.email as user_email,
        s.name as service_name,
        st.name as staff_name
      FROM reviews r
      LEFT JOIN users u ON r.user_id = u.id
      LEFT JOIN services s ON r.service_id = s.id
      LEFT JOIN staff st ON r.staff_id = st.id
      WHERE r.user_id = ?
      ORDER BY r.created_at DESC
    `,
      [userId]
    );
    return rows;
  },
};

module.exports = Review;
