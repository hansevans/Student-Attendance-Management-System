const db = require("../config/db");

// ==============================
// Get All Students
// ==============================
exports.getStudents = async (req, res) => {
  try {
    const sql = `
      SELECT *
      FROM students
      ORDER BY id DESC
    `;

    const [rows] = await db.query(sql);

    res.json(rows);

  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Failed to load students",
    });
  }
};

// ==============================
// Create Student
// ==============================
exports.createStudent = async (req, res) => {
  try {

    const {
      admission_number,
      first_name,
      last_name,
      gender,
      department,
      class_name,
      stream,
      status,
      email,
      phone,
    } = req.body;

    const sql = `
      INSERT INTO students
      (
        admission_number,
        first_name,
        last_name,
        gender,
        department,
        class_name,
        stream,
        status,
        email,
        phone
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;

    const [result] = await db.query(sql, [
      admission_number,
      first_name,
      last_name,
      gender,
      department,
      class_name,
      stream,
      status,
      email,
      phone,
    ]);

    res.status(201).json({
      message: "Student created successfully",
      id: result.insertId,
    });

  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Failed to create student",
    });
  }
};

// ==============================
// Update Student
// ==============================
exports.updateStudent = async (req, res) => {
  try {

    const { id } = req.params;

    const {
      admission_number,
      first_name,
      last_name,
      gender,
      department,
      class_name,
      stream,
      status,
      email,
      phone,
    } = req.body;

    const sql = `
      UPDATE students
      SET
        admission_number=?,
        first_name=?,
        last_name=?,
        gender=?,
        department=?,
        class_name=?,
        stream=?,
        status=?,
        email=?,
        phone=?
      WHERE id=?
    `;

    await db.query(sql, [
      admission_number,
      first_name,
      last_name,
      gender,
      department,
      class_name,
      stream,
      status,
      email,
      phone,
      id,
    ]);

    res.json({
      message: "Student updated successfully",
    });

  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Failed to update student",
    });
  }
};

// ==============================
// Delete Student
// ==============================
exports.deleteStudent = async (req, res) => {
  try {

    const { id } = req.params;

    await db.query(
      "DELETE FROM students WHERE id=?",
      [id]
    );

    res.json({
      message: "Student deleted successfully",
    });

  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Failed to delete student",
    });
  }
};