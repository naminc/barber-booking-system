const db = require("../config/db");

const Service = {
  // Get all với pagination, sorting, filtering và search
  async getAll(options = {}) {
    const {
      page = 1,
      limit = 10,
      sort = "id:desc",
      search = "",
      filter = {},
    } = options;

    // Build WHERE clause
    let whereConditions = [];
    let queryParams = [];

    // Search: tìm kiếm trong name và description
    if (search) {
      whereConditions.push("(name LIKE ? OR description LIKE ?)");
      const searchTerm = `%${search}%`;
      queryParams.push(searchTerm, searchTerm);
    }

    // Filter: status
    if (filter.status) {
      whereConditions.push("status = ?");
      queryParams.push(filter.status);
    }

    const whereClause =
      whereConditions.length > 0
        ? `WHERE ${whereConditions.join(" AND ")}`
        : "";

    // Parse sort parameter (format: field:order)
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
      sortOrder?.toUpperCase() === "ASC" ? "ASC" : "DESC";

    // Count total records
    const countSql = `SELECT COUNT(*) as total FROM services ${whereClause}`;
    const [countRows] = await db.query(countSql, queryParams);
    const total = countRows[0].total;

    // Pagination
    const offset = (page - 1) * limit;
    const limitInt = parseInt(limit);
    const offsetInt = parseInt(offset);

    // Main query
    const sql = `
      SELECT * FROM services
      ${whereClause}
      ORDER BY ${orderByField} ${orderByDirection}
      LIMIT ${limitInt} OFFSET ${offsetInt}
    `;

    const [rows] = await db.query(sql, queryParams);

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

  // Get all simple (backward compatibility)
  async getAllSimple() {
    const [rows] = await db.query("SELECT * FROM services");
    return rows;
  },

  async getById(id) {
    const [rows] = await db.query("SELECT * FROM services WHERE id = ?", [id]);
    return rows[0];
  },
  async create(data) {
    const [result] = await db.query("INSERT INTO services SET ?", [data]);
    return { id: result.insertId, ...data };
  },
  async update(id, data) {
    const [result] = await db.query("UPDATE services SET ? WHERE id = ?", [
      data,
      id,
    ]);
    return result.affectedRows;
  },
  async delete(id) {
    const [result] = await db.query("DELETE FROM services WHERE id = ?", [id]);
    return result.affectedRows;
  },
};
module.exports = Service;
