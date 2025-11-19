const db = require("../config/db");

const Staff = {
  async getAll(options = {}) {
    const {
      page = 1,
      limit = 10,
      sort = "id:desc",
      search = "",
      filter = {},
    } = options;

    // Build WHERE clause
    const conditions = [];
    const params = [];

    // Search in name, specialization, phone
    if (search) {
      conditions.push("(name LIKE ? OR specialization LIKE ? OR phone LIKE ?)");
      const searchPattern = `%${search}%`;
      params.push(searchPattern, searchPattern, searchPattern);
    }

    // Apply filters
    Object.keys(filter).forEach((key) => {
      if (filter[key]) {
        conditions.push(`${key} = ?`);
        params.push(filter[key]);
      }
    });

    const whereClause =
      conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";

    // Parse sort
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
    const order = sortOrder?.toUpperCase() === "ASC" ? "ASC" : "DESC";

    // Get total count
    const countSql = `SELECT COUNT(*) as total FROM staff ${whereClause}`;
    const [countRows] = await db.query(countSql, params);
    const total = countRows[0].total;

    // Get paginated data
    const offset = (page - 1) * limit;
    const limitInt = parseInt(limit);
    const offsetInt = parseInt(offset);

    const dataSql = `
      SELECT id, name, specialization, phone, experience, image, status, created_at, updated_at 
      FROM staff 
      ${whereClause}
      ORDER BY ${field} ${order}
      LIMIT ${limitInt} OFFSET ${offsetInt}
    `;
    const [rows] = await db.query(dataSql, params);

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

  async getAllSimple() {
    const sql =
      "SELECT id, name, specialization, phone, experience, image, status, created_at, updated_at FROM staff";
    const [rows] = await db.query(sql);
    return rows;
  },

  async getById(id) {
    const sql =
      "SELECT id, name, specialization, phone, experience, image, status, created_at, updated_at FROM staff WHERE id = ?";
    const [rows] = await db.query(sql, [id]);
    return rows[0];
  },

  async create({ name, specialization, phone, experience, image, status }) {
    const sql = `INSERT INTO staff (name, specialization, phone, experience, image, status) VALUES (?, ?, ?, ?, ?, ?)`;
    const [result] = await db.query(sql, [
      name,
      specialization,
      phone,
      experience,
      image || null,
      status || "active",
    ]);
    return {
      id: result.insertId,
      name,
      specialization,
      phone,
      experience,
      image,
      status,
    };
  },

  async update(id, { name, specialization, phone, experience, image, status }) {
    const sql = `UPDATE staff SET name = ?, specialization = ?, phone = ?, experience = ?, image = ?, status = ? WHERE id = ?`;
    const [result] = await db.query(sql, [
      name,
      specialization,
      phone,
      experience,
      image,
      status,
      id,
    ]);
    return result;
  },

  async delete(id) {
    const sql = "DELETE FROM staff WHERE id = ?";
    const [result] = await db.query(sql, [id]);
    return result;
  },

  async getStaffCount() {
    const sql = "SELECT COUNT(*) as total FROM staff";
    const [rows] = await db.query(sql);
    return rows[0].total;
  },

  async getActiveStaffCount() {
    const sql = "SELECT COUNT(*) as total FROM staff WHERE status = 'active'";
    const [rows] = await db.query(sql);
    return rows[0].total;
  },
};

module.exports = Staff;
