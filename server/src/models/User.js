const db = require("../config/db");

const User = {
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

    // Search in name, email, phone
    if (search) {
      conditions.push("(name LIKE ? OR email LIKE ? OR phone LIKE ?)");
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
      "email",
      "phone",
      "role",
      "status",
      "created_at",
      "updated_at",
    ];
    const field = validSortFields.includes(sortField) ? sortField : "id";
    const order = sortOrder?.toUpperCase() === "ASC" ? "ASC" : "DESC";

    // Get total count
    const countSql = `SELECT COUNT(*) as total FROM users ${whereClause}`;
    const [countRows] = await db.query(countSql, params);
    const total = countRows[0].total;

    // Get paginated data
    const offset = (page - 1) * limit;
    const limitInt = parseInt(limit);
    const offsetInt = parseInt(offset);

    const dataSql = `
      SELECT id, name, email, phone, role, status, created_at, updated_at 
      FROM users 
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
    const [rows] = await db.query(
      "SELECT id, name, email, phone, role, status, created_at, updated_at FROM users"
    );
    return rows;
  },

  async findByEmail(email) {
    const [rows] = await db.query(
      "SELECT id, name, email, phone, password, role, status FROM users WHERE email = ?",
      [email]
    );
    return rows[0] || null;
  },

  async findByPhone(phone) {
    const [rows] = await db.query(
      "SELECT id, name, email, phone, role, status FROM users WHERE phone = ?",
      [phone]
    );
    return rows[0] || null;
  },

  async create({
    name,
    email,
    password,
    role,
    phone = null,
    status = "active",
  }) {
    const sql = `INSERT INTO users (name, email, password, role, phone, status) VALUES (?, ?, ?, ?, ?, ?)`;
    const [result] = await db.query(sql, [
      name,
      email,
      password,
      role,
      phone,
      status,
    ]);
    return { id: result.insertId, name, email, role, phone, status };
  },

  async delete(id) {
    const [result] = await db.query("DELETE FROM users WHERE id = ?", [id]);
    return result.affectedRows;
  },

  async findById(id) {
    const [rows] = await db.query(
      "SELECT id, name, email, phone, role, status FROM users WHERE id = ?",
      [id]
    );
    return rows[0];
  },

  async update(id, data) {
    const allowedFields = [
      "name",
      "email",
      "phone",
      "role",
      "status",
      "password",
    ];
    const fields = Object.keys(data).filter((f) => allowedFields.includes(f));

    if (fields.length === 0) {
      return await this.findById(id);
    }

    const values = fields.map((f) => data[f]);
    const setClause = fields.map((field) => `${field} = ?`).join(", ");
    const sql = `UPDATE users SET ${setClause} WHERE id = ?`;
    await db.query(sql, [...values, id]);
    return await this.findById(id);
  },
};

module.exports = User;
