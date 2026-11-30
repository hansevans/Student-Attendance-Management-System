const db = require("../config/db");

// ==========================================
// GET ASSIGNMENTS FOR A CLASS
// ==========================================
exports.getClassAssignments = async (req, res) => {
  try {
    const { classId } = req.params;

    const [rows] = await db.query(
      `
      SELECT
        cua.id,
        cua.class_id,
        cua.unit_id,
        cua.lecturer_id,
        cua.status,

        u.unit_code,
        u.unit_name,

        usr.full_name AS lecturer_name,
        usr.email AS lecturer_email

      FROM class_unit_assignments cua

      INNER JOIN units u
        ON cua.unit_id = u.id

      INNER JOIN users usr
        ON cua.lecturer_id = usr.id

      WHERE cua.class_id = ?

      ORDER BY u.unit_name ASC
      `,
      [classId]
    );

    res.json({
      success: true,
      data: rows,
    });
  } catch (error) {
    console.error("Get assignments error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to load lecturer assignments.",
    });
  }
};

// ==========================================
// ASSIGN LECTURER TO UNIT
// ==========================================
exports.assignLecturer = async (req, res) => {
  try {
    const {
      class_id,
      unit_id,
      lecturer_id,
    } = req.body;

    if (!class_id || !unit_id || !lecturer_id) {
      return res.status(400).json({
        success: false,
        message: "Class, unit and lecturer are required.",
      });
    }

    // Make sure lecturer exists and is actually a lecturer
    const [lecturer] = await db.query(
      `
      SELECT id
      FROM users
      WHERE id = ?
      AND role = 'lecturer'
      `,
      [lecturer_id]
    );

    if (lecturer.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid lecturer.",
      });
    }

    // Make sure the class exists
    const [classRows] = await db.query(
      `
      SELECT id, course_id
      FROM classes
      WHERE id = ?
      `,
      [class_id]
    );

    if (classRows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Class not found.",
      });
    }

    // Make sure the unit belongs to the class course
    const [unitRows] = await db.query(
      `
      SELECT id
      FROM units
      WHERE id = ?
      AND course_id = ?
      `,
      [unit_id, classRows[0].course_id]
    );

    if (unitRows.length === 0) {
      return res.status(400).json({
        success: false,
        message: "This unit does not belong to the selected class.",
      });
    }

    // Check existing assignment
    const [existing] = await db.query(
      `
      SELECT id
      FROM class_unit_assignments
      WHERE class_id = ?
      AND unit_id = ?
      `,
      [class_id, unit_id]
    );

    if (existing.length > 0) {
      return res.status(400).json({
        success: false,
        message: "This unit is already assigned to a lecturer.",
      });
    }

    // Create assignment
    const [result] = await db.query(
      `
      INSERT INTO class_unit_assignments
      (
        class_id,
        unit_id,
        lecturer_id,
        status
      )
      VALUES (?, ?, ?, 'Active')
      `,
      [class_id, unit_id, lecturer_id]
    );

    res.status(201).json({
      success: true,
      message: "Lecturer assigned successfully.",
      id: result.insertId,
    });

  } catch (error) {
    console.error("Assign lecturer error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to assign lecturer.",
    });
  }
};

// ==========================================
// CHANGE LECTURER
// ==========================================
exports.updateAssignment = async (req, res) => {
  try {
    const { id } = req.params;
    const { lecturer_id } = req.body;

    if (!lecturer_id) {
      return res.status(400).json({
        success: false,
        message: "Lecturer is required.",
      });
    }

    const [lecturer] = await db.query(
      `
      SELECT id
      FROM users
      WHERE id = ?
      AND role = 'lecturer'
      `,
      [lecturer_id]
    );

    if (lecturer.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid lecturer.",
      });
    }

    await db.query(
      `
      UPDATE class_unit_assignments
      SET lecturer_id = ?
      WHERE id = ?
      `,
      [lecturer_id, id]
    );

    res.json({
      success: true,
      message: "Lecturer assignment updated successfully.",
    });

  } catch (error) {
    console.error("Update assignment error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to update assignment.",
    });
  }
};

// ==========================================
// DELETE ASSIGNMENT
// ==========================================
exports.deleteAssignment = async (req, res) => {
  try {
    const { id } = req.params;

    await db.query(
      `
      DELETE FROM class_unit_assignments
      WHERE id = ?
      `,
      [id]
    );

    res.json({
      success: true,
      message: "Assignment removed successfully.",
    });

  } catch (error) {
    console.error("Delete assignment error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to remove assignment.",
    });
  }
};