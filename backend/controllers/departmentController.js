const db = require("../config/db");

// =====================================================
// GET ALL DEPARTMENTS
// =====================================================
exports.getDepartments = async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT id, name, code, created_at
      FROM departments
      ORDER BY name ASC
    `);

    return res.json(rows);
  } catch (error) {
    console.error("GET DEPARTMENTS ERROR:", error);

    return res.status(500).json({
      message: "Failed to fetch departments"
    });
  }
};

// =====================================================
// GET DEPARTMENT BY ID
// =====================================================
exports.getDepartmentById = async (req, res) => {
  try {
    const { id } = req.params;

    const [rows] = await db.query(
      `SELECT id, name, code, created_at
       FROM departments
       WHERE id = ?`,
      [id]
    );

    if (rows.length === 0) {
      return res.status(404).json({
        message: "Department not found"
      });
    }

    return res.json(rows[0]);
  } catch (error) {
    console.error("GET DEPARTMENT ERROR:", error);

    return res.status(500).json({
      message: "Failed to fetch department"
    });
  }
};

// =====================================================
// CREATE DEPARTMENT — SUPER ADMIN ONLY
// =====================================================
exports.createDepartment = async (req, res) => {
  try {
    const name = String(req.body.name || "").trim();
    const code = String(req.body.code || "").trim().toUpperCase();

    if (!name || !code) {
      return res.status(400).json({
        success: false,
        message: "Department name and code are required."
      });
    }

    if (name.length > 100 || code.length > 20) {
      return res.status(400).json({
        success: false,
        message: "Department name or code exceeds the allowed length."
      });
    }

    const [existing] = await db.query(
      `SELECT id FROM departments
       WHERE LOWER(name) = LOWER(?) OR UPPER(code) = UPPER(?)`,
      [name, code]
    );

    if (existing.length > 0) {
      return res.status(409).json({
        success: false,
        message: "A department with this name or code already exists."
      });
    }

    const [result] = await db.query(
      `INSERT INTO departments (name, code)
       VALUES (?, ?)`,
      [name, code]
    );

    const [rows] = await db.query(
      `SELECT id, name, code, created_at
       FROM departments
       WHERE id = ?`,
      [result.insertId]
    );

    return res.status(201).json({
      success: true,
      message: "Department created successfully.",
      department: rows[0]
    });
  } catch (error) {
    console.error("CREATE DEPARTMENT ERROR:", error);

    if (error.code === "ER_DUP_ENTRY") {
      return res.status(409).json({
        success: false,
        message: "Department name or code already exists."
      });
    }

    return res.status(500).json({
      success: false,
      message: "Failed to create department."
    });
  }
};