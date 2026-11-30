const db = require("../config/db");

// =========================
// GET ALL ASSIGNMENTS
// =========================
exports.getAssignments = async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT
        la.id,
        u.full_name AS lecturer,
        c.class_code,
        un.unit_name,
        la.academic_year,
        la.status
      FROM lecturer_assignments la
      JOIN users u
        ON la.lecturer_id = u.id
      JOIN classes c
        ON la.class_id = c.id
      JOIN units un
        ON la.unit_id = un.id
      ORDER BY u.full_name ASC
    `);

    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({
      message: "Failed to fetch assignments",
    });
  }
};

// =========================
// CREATE ASSIGNMENT
// =========================
exports.createAssignment = async (req, res) => {
  try {
    const {
      lecturer_id,
      class_id,
      unit_id,
      academic_year,
      status,
    } = req.body;

    const [exists] = await db.query(
      `SELECT id
       FROM lecturer_assignments
       WHERE lecturer_id=?
       AND class_id=?
       AND unit_id=?`,
      [lecturer_id, class_id, unit_id]
    );

    if (exists.length > 0) {
      return res.status(400).json({
        message: "Assignment already exists.",
      });
    }

    const [result] = await db.query(
      `
      INSERT INTO lecturer_assignments
      (
        lecturer_id,
        class_id,
        unit_id,
        academic_year,
        status
      )
      VALUES (?, ?, ?, ?, ?)
      `,
      [
        lecturer_id,
        class_id,
        unit_id,
        academic_year,
        status,
      ]
    );

    res.status(201).json({
      message: "Assignment created successfully.",
      id: result.insertId,
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({
      message: "Failed to create assignment",
    });
  }
};

// =========================
// DELETE ASSIGNMENT
// =========================
exports.deleteAssignment = async (req, res) => {
  try {
    await db.query(
      "DELETE FROM lecturer_assignments WHERE id=?",
      [req.params.id]
    );

    res.json({
      message: "Assignment deleted.",
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({
      message: "Delete failed",
    });
  }
};