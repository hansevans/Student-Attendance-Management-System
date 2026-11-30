
const db = require("../config/db");
const crypto = require("crypto");
const bcrypt = require("bcryptjs");

// =====================================================
// GET ALL LECTURERS
// =====================================================
const getLecturers = async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT
        id,
        full_name,
        email,
        role,
        is_active,
        created_at
      FROM users
      WHERE role = 'lecturer'
      ORDER BY full_name ASC
    `);

    res.json({ success: true, data: rows });
  } catch (error) {
    console.error("GET LECTURERS ERROR:", error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// =====================================================
// GET LECTURER BY ID
// =====================================================
const getLecturerById = async (req, res) => {
  try {
    const { id } = req.params;

    const [rows] = await db.query(
      `SELECT id, full_name, email, role, is_active, created_at
       FROM users
       WHERE id = ? AND role = 'lecturer'`,
      [id]
    );

    if (rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Lecturer not found.",
      });
    }

    res.json({ success: true, data: rows[0] });
  } catch (error) {
    console.error("GET LECTURER ERROR:", error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// =====================================================
// CREATE LECTURER
// =====================================================
const createLecturer = async (req, res) => {
  try {
    const { full_name, email } = req.body;

    if (!full_name || !email) {
      return res.status(400).json({
        success: false,
        message: "Full name and email are required.",
      });
    }

    const cleanName = full_name.trim();
    const cleanEmail = email.trim().toLowerCase();

    const [existing] = await db.query(
      "SELECT id FROM users WHERE email = ?",
      [cleanEmail]
    );

    if (existing.length > 0) {
      return res.status(400).json({
        success: false,
        message: "A user with this email already exists.",
      });
    }

    const setupToken = crypto.randomBytes(32).toString("hex");

    const expires = new Date(Date.now() + 24 * 60 * 60 * 1000);

    const [result] = await db.query(
      `INSERT INTO users
       (full_name, email, password, role, is_active,
        password_setup_token, password_setup_expires)
       VALUES (?, ?, NULL, 'lecturer', 1, ?, ?)`,
      [cleanName, cleanEmail, setupToken, expires]
    );

    const setupLink =
      `http://192.168.10.66:5173/set-password?token=${setupToken}`;

    res.status(201).json({
      success: true,
      message: "Lecturer created successfully.",
      lecturerId: result.insertId,
      setupLink,
    });
  } catch (error) {
    console.error("CREATE LECTURER ERROR:", error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// =====================================================
// SET LECTURER PASSWORD
// =====================================================
const setLecturerPassword = async (req, res) => {
  try {
    const { token, password } = req.body;

    if (!token || !password) {
      return res.status(400).json({
        success: false,
        message: "Token and password are required.",
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        message: "Password must be at least 6 characters.",
      });
    }

    const [rows] = await db.query(
      `SELECT id
       FROM users
       WHERE password_setup_token = ?
       AND password_setup_expires > NOW()
       AND role = 'lecturer'`,
      [token]
    );

    if (rows.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid or expired password setup link.",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    await db.query(
      `UPDATE users
       SET password = ?,
           password_setup_token = NULL,
           password_setup_expires = NULL,
           is_active = 1
       WHERE id = ?`,
      [hashedPassword, rows[0].id]
    );

    res.json({
      success: true,
      message: "Password created successfully. You can now login.",
    });
  } catch (error) {
    console.error("SET LECTURER PASSWORD ERROR:", error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// =====================================================
// UPDATE LECTURER
// =====================================================
const updateLecturer = async (req, res) => {
  try {
    const { id } = req.params;
    const { full_name, email, is_active } = req.body;

    if (!full_name || !email) {
      return res.status(400).json({
        success: false,
        message: "Full name and email are required.",
      });
    }

    const cleanName = full_name.trim();
    const cleanEmail = email.trim().toLowerCase();

    const [existing] = await db.query(
      "SELECT id FROM users WHERE email = ? AND id != ?",
      [cleanEmail, id]
    );

    if (existing.length > 0) {
      return res.status(400).json({
        success: false,
        message: "Another user already uses this email.",
      });
    }

    const [result] = await db.query(
      `UPDATE users
       SET full_name = ?, email = ?, is_active = ?
       WHERE id = ? AND role = 'lecturer'`,
      [cleanName, cleanEmail, is_active === undefined ? 1 : is_active, id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: "Lecturer not found.",
      });
    }

    res.json({
      success: true,
      message: "Lecturer updated successfully.",
    });
  } catch (error) {
    console.error("UPDATE LECTURER ERROR:", error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// =====================================================
// DELETE LECTURER
// =====================================================
const deleteLecturer = async (req, res) => {
  try {
    const { id } = req.params;

    const [result] = await db.query(
      "DELETE FROM users WHERE id = ? AND role = 'lecturer'",
      [id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: "Lecturer not found.",
      });
    }

    res.json({
      success: true,
      message: "Lecturer deleted successfully.",
    });
  } catch (error) {
    console.error("DELETE LECTURER ERROR:", error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// =====================================================
// GET LECTURER ASSIGNED CLASSES
// =====================================================
const getMyClasses = async (req, res) => {
  try {
    const { lecturer_id } = req.query;

    if (!lecturer_id) {
      return res.status(400).json({
        success: false,
        message: "lecturer_id is required.",
      });
    }

    const [lecturer] = await db.query(
      `SELECT id
       FROM users
       WHERE id = ? AND role = 'lecturer'`,
      [lecturer_id]
    );

    if (lecturer.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Lecturer not found.",
      });
    }

    const [rows] = await db.query(
      `SELECT
         c.id AS class_id,
         c.class_code,
         c.course_id,
         co.course_name,
         cua.unit_id,
         u.unit_code,
         u.unit_name,
         (SELECT COUNT(*)
          FROM students s
          WHERE s.class_name = c.class_code) AS student_count
       FROM class_unit_assignments cua
       INNER JOIN classes c ON cua.class_id = c.id
       LEFT JOIN courses co ON c.course_id = co.id
       LEFT JOIN units u ON cua.unit_id = u.id
       WHERE cua.lecturer_id = ?
         AND cua.status = 'Active'
         AND c.status = 'Active'
       ORDER BY c.class_code ASC, u.unit_code ASC`,
      [lecturer_id]
    );

    res.json({ success: true, data: rows });
  } catch (error) {
    console.error("GET MY CLASSES ERROR:", error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// =====================================================
// GET TODAY'S TIMETABLE FOR A LECTURER
// =====================================================
const getMyTodayTimetable = async (req, res) => {
  try {
    const { lecturer_id } = req.query;

    if (!lecturer_id) {
      return res.status(400).json({
        success: false,
        message: "lecturer_id is required.",
      });
    }

    const [lecturer] = await db.query(
      `SELECT id
       FROM users
       WHERE id = ? AND role = 'lecturer'`,
      [lecturer_id]
    );

    if (lecturer.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Lecturer not found.",
      });
    }

    const [rows] = await db.query(
      `SELECT
         t.id,
         t.class_id,
         t.unit_id,
         t.lecturer_id,
         t.day_of_week,
         t.start_time,
         t.end_time,
         t.room,
         t.academic_year,
         t.semester,
         c.class_code,
         u.unit_code,
         u.unit_name,
         l.full_name AS lecturer_name,
         CASE
           WHEN CURTIME() < t.start_time THEN 'Upcoming'
           WHEN CURTIME() < t.end_time THEN 'Ongoing'
           ELSE 'Completed'
         END AS lesson_status
       FROM timetable t
       INNER JOIN classes c ON t.class_id = c.id
       INNER JOIN units u ON t.unit_id = u.id
       LEFT JOIN users l ON t.lecturer_id = l.id
       WHERE t.lecturer_id = ?
         AND t.day_of_week = DAYNAME(CURDATE())
         AND t.status = 'Active'
         AND c.status = 'Active'
       ORDER BY t.start_time ASC`,
      [lecturer_id]
    );

    res.json({ success: true, data: rows });
  } catch (error) {
    console.error("GET LECTURER TODAY TIMETABLE ERROR:", error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// =====================================================
// EXPORTS
// =====================================================
module.exports = {
  getLecturers,
  getLecturerById,
  createLecturer,
  setLecturerPassword,
  updateLecturer,
  deleteLecturer,
  getMyClasses,
  getMyTodayTimetable,
};
