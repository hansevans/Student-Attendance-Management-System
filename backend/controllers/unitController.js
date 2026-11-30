const db = require("../config/db");

// ==================================
// GET ALL UNITS
// ==================================
exports.getUnits = async (req, res) => {
  try {
    const sql = `
      SELECT
        u.id,
        u.unit_code,
        u.unit_name,
        u.course_id,
        c.course_name,
        u.semester,
        u.credit_hours,
        u.description
      FROM units u
      LEFT JOIN courses c
        ON u.course_id = c.id
      ORDER BY u.unit_name ASC
    `;

    const [rows] = await db.query(sql);

    res.json({
      success: true,
      units: rows,
    });

  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ==================================
// GET UNIT BY ID
// ==================================
exports.getUnitById = async (req, res) => {
  try {
    const { id } = req.params;

    const sql = `
      SELECT
        u.id,
        u.unit_code,
        u.unit_name,
        u.course_id,
        c.course_name,
        u.semester,
        u.credit_hours,
        u.description
      FROM units u
      LEFT JOIN courses c
        ON u.course_id = c.id
      WHERE u.id = ?
    `;

    const [rows] = await db.query(sql, [id]);

    if (rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Unit not found.",
      });
    }

    res.json({
      success: true,
      unit: rows[0],
    });

  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ==================================
// CREATE UNIT
// ==================================
exports.createUnit = async (req, res) => {
  try {
    const {
      unit_code,
      unit_name,
      course_id,
      semester,
      credit_hours,
      description,
    } = req.body;

    if (!unit_code || !unit_name || !course_id) {
      return res.status(400).json({
        success: false,
        message: "Unit code, unit name and course are required.",
      });
    }

    const sql = `
      INSERT INTO units
      (
        unit_code,
        unit_name,
        course_id,
        semester,
        credit_hours,
        description
      )
      VALUES (?, ?, ?, ?, ?, ?)
    `;

    const [result] = await db.query(sql, [
      unit_code,
      unit_name,
      course_id,
      semester,
      credit_hours || 3,
      description || null,
    ]);

    res.status(201).json({
      success: true,
      message: "Unit created successfully.",
      id: result.insertId,
    });

  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ==================================
// UPDATE UNIT
// ==================================
exports.updateUnit = async (req, res) => {
  try {
    const { id } = req.params;

    const {
      unit_code,
      unit_name,
      course_id,
      semester,
      credit_hours,
      
    } = req.body;

    const sql = `
      UPDATE units
      SET
        unit_code = ?,
        unit_name = ?,
        course_id = ?,
        semester = ?,
        credit_hours = ?,
        
      WHERE id = ?
    `;

    await db.query(sql, [
      unit_code,
      unit_name,
      course_id,
      semester,
      credit_hours,
     
      id,
    ]);

    res.json({
      success: true,
      message: "Unit updated successfully.",
    });

  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ==================================
// DELETE UNIT
// ==================================
exports.deleteUnit = async (req, res) => {
  try {
    const { id } = req.params;

    await db.query(
      "DELETE FROM units WHERE id = ?",
      [id]
    );

    res.json({
      success: true,
      message: "Unit deleted successfully.",
    });

  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};