const db = require("../config/db");

// =====================================================
// GET ALL COURSES
// =====================================================
exports.getCourses = async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT
        c.id,
        c.course_name,
        c.department_id,
        d.name AS department_name,
        d.code AS department_code
      FROM courses c
      LEFT JOIN departments d
        ON c.department_id = d.id
      ORDER BY c.course_name ASC
    `);

    res.json(rows);

  } catch (error) {
    console.error("GET COURSES ERROR:", error);

    res.status(500).json({
      message: "Failed to fetch courses",
      error: error.message
    });
  }
};


// =====================================================
// GET COURSE BY ID
// =====================================================
exports.getCourseById = async (req, res) => {
  try {
    const { id } = req.params;

    const [rows] = await db.query(
      `
      SELECT
        c.id,
        c.course_name,
        c.department_id,
        d.name AS department_name,
        d.code AS department_code
      FROM courses c
      LEFT JOIN departments d
        ON c.department_id = d.id
      WHERE c.id = ?
      `,
      [id]
    );

    if (rows.length === 0) {
      return res.status(404).json({
        message: "Course not found"
      });
    }

    res.json(rows[0]);

  } catch (error) {
    console.error("GET COURSE BY ID ERROR:", error);

    res.status(500).json({
      message: "Failed to fetch course",
      error: error.message
    });
  }
};


// =====================================================
// CREATE COURSE
// =====================================================
exports.createCourse = async (req, res) => {
  try {
    const { course_name, department_id } = req.body;

    if (!course_name || !department_id) {
      return res.status(400).json({
        message: "Course name and department are required."
      });
    }

    const cleanCourseName = course_name.trim();

    const [result] = await db.query(
      `
      INSERT INTO courses
      (
        course_name,
        department_id
      )
      VALUES (?, ?)
      `,
      [
        cleanCourseName,
        department_id
      ]
    );

    res.status(201).json({
      message: "Course created successfully",
      id: result.insertId
    });

  } catch (error) {
    console.error("CREATE COURSE ERROR:", error);

    res.status(500).json({
      message: error.message
    });
  }
};


// =====================================================
// UPDATE COURSE
// =====================================================
exports.updateCourse = async (req, res) => {
  try {
    const { id } = req.params;

    const { course_name, department_id } = req.body;

    if (!course_name || !department_id) {
      return res.status(400).json({
        message: "Course name and department are required."
      });
    }

    const [result] = await db.query(
      `
      UPDATE courses
      SET
        course_name = ?,
        department_id = ?
      WHERE id = ?
      `,
      [
        course_name.trim(),
        department_id,
        id
      ]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        message: "Course not found"
      });
    }

    res.json({
      message: "Course updated successfully"
    });

  } catch (error) {
    console.error("UPDATE COURSE ERROR:", error);

    res.status(500).json({
      message: error.message
    });
  }
};


// =====================================================
// DELETE COURSE
// =====================================================
exports.deleteCourse = async (req, res) => {
  try {
    const { id } = req.params;

    const [result] = await db.query(
      `
      DELETE FROM courses
      WHERE id = ?
      `,
      [id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        message: "Course not found"
      });
    }

    res.json({
      message: "Course deleted successfully"
    });

  } catch (error) {
    console.error("DELETE COURSE ERROR:", error);

    res.status(500).json({
      message: error.message
    });
  }
};