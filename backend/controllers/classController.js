
const db = require("../config/db");

// =====================================================
// GET ALL CLASSES
// =====================================================
const getClasses = async (req, res) => {
  try {
    const sql = `
      SELECT
        c.id,
        c.class_code,
        c.course_id,
        co.course_name,
        c.level,
        c.stream,
        c.academic_year,
        c.status,
        (
          SELECT COUNT(*)
          FROM students s
          WHERE s.class_name = c.class_code
            AND s.stream = c.stream
            AND s.status = 'Active'
        ) AS student_count,
        (
          SELECT COUNT(DISTINCT cua.unit_id)
          FROM class_unit_assignments cua
          WHERE cua.class_id = c.id
            AND cua.status = 'Active'
        ) AS unit_count
      FROM classes c
      LEFT JOIN courses co ON c.course_id = co.id
      ORDER BY c.class_code ASC, c.stream ASC
    `;

    const [results] = await db.query(sql);
    return res.json({ success: true, data: results });
  } catch (err) {
    console.error("GET ALL CLASSES ERROR:", err);
    return res.status(500).json({ success: false, message: err.message });
  }
};

// =====================================================
// GET CLASS BY ID
// =====================================================
const getClassById = async (req, res) => {
  try {
    const { id } = req.params;

    const [results] = await db.query(
      `
      SELECT
        c.id,
        c.class_code,
        c.course_id,
        co.code AS course_code,
        co.course_name,
        d.id AS department_id,
        d.name AS department_name,
        c.level,
        c.stream,
        c.academic_year,
        c.status,
        (
          SELECT COUNT(*)
          FROM students s
          WHERE s.class_name = c.class_code
            AND s.stream = c.stream
            AND s.status = 'Active'
        ) AS student_count,
        (
          SELECT COUNT(DISTINCT cua.unit_id)
          FROM class_unit_assignments cua
          WHERE cua.class_id = c.id
            AND cua.status = 'Active'
        ) AS unit_count
      FROM classes c
      LEFT JOIN courses co ON c.course_id = co.id
      LEFT JOIN departments d ON co.department_id = d.id
      WHERE c.id = ?
      `,
      [id]
    );

    if (!results.length) {
      return res.status(404).json({ success: false, message: "Class not found." });
    }

    return res.json({ success: true, data: results[0] });
  } catch (err) {
    console.error("GET CLASS BY ID ERROR:", err);
    return res.status(500).json({ success: false, message: err.message });
  }
};

// =====================================================
// GET UNITS FOR A CLASS
// =====================================================
const getClassUnits = async (req, res) => {
  try {
    const { id } = req.params;

    const [results] = await db.query(
      `
      SELECT
        u.id,
        u.unit_code,
        u.unit_name,
        cua.id AS assignment_id,
        cua.lecturer_id,
        l.full_name AS lecturer_name,
        cua.status AS assignment_status
      FROM units u
      INNER JOIN classes c ON u.course_id = c.course_id
      LEFT JOIN class_unit_assignments cua
        ON cua.class_id = c.id
        AND cua.unit_id = u.id
        AND cua.status = 'Active'
      LEFT JOIN users l ON cua.lecturer_id = l.id
      WHERE c.id = ?
      ORDER BY u.unit_code ASC
      `,
      [id]
    );

    return res.json({ success: true, data: results });
  } catch (err) {
    console.error("GET CLASS UNITS ERROR:", err);
    return res.status(500).json({ success: false, message: err.message });
  }
};

// =====================================================
// GET STUDENTS FOR A CLASS
// =====================================================
const getClassStudents = async (req, res) => {
  try {
    const { id } = req.params;

    const [results] = await db.query(
      `
      SELECT
        s.id,
        s.admission_number,
        s.first_name,
        s.last_name,
        CONCAT(COALESCE(s.first_name, ''), ' ', COALESCE(s.last_name, '')) AS full_name,
        s.email,
        s.phone,
        s.gender,
        s.status,
        s.class_name,
        s.stream,
        s.department,
        s.created_at
      FROM students s
      INNER JOIN classes c
        ON s.class_name = c.class_code
        AND s.stream = c.stream
      WHERE c.id = ?
      ORDER BY s.first_name ASC, s.last_name ASC, s.admission_number ASC
      `,
      [id]
    );

    return res.json({ success: true, data: results });
  } catch (err) {
    console.error("GET CLASS STUDENTS ERROR:", err);
    return res.status(500).json({ success: false, message: err.message });
  }
};

// =====================================================
// GET LECTURERS FOR A CLASS
// =====================================================
const getClassLecturers = async (req, res) => {
  try {
    const { id } = req.params;

    const [results] = await db.query(
      `
      SELECT DISTINCT u.id, u.full_name, u.email
      FROM class_unit_assignments cua
      INNER JOIN users u ON cua.lecturer_id = u.id
      WHERE cua.class_id = ?
        AND cua.status = 'Active'
        AND cua.lecturer_id IS NOT NULL
      ORDER BY u.full_name ASC
      `,
      [id]
    );

    return res.json({ success: true, data: results });
  } catch (err) {
    console.error("GET CLASS LECTURERS ERROR:", err);
    return res.status(500).json({ success: false, message: err.message });
  }
};

// =====================================================
// ASSIGN LECTURER TO UNIT
// =====================================================
const assignLecturerToUnit = async (req, res) => {
  try {
    const { id } = req.params;
    const { unit_id, lecturer_id } = req.body;

    if (!unit_id || !lecturer_id) {
      return res.status(400).json({
        success: false,
        message: "Unit ID and lecturer ID are required."
      });
    }

    const [classes] = await db.query(
      "SELECT id, course_id FROM classes WHERE id = ?",
      [id]
    );

    if (!classes.length) {
      return res.status(404).json({ success: false, message: "Class not found." });
    }

    const [units] = await db.query(
      "SELECT id, course_id FROM units WHERE id = ?",
      [unit_id]
    );

    if (!units.length) {
      return res.status(404).json({ success: false, message: "Unit not found." });
    }

    if (Number(units[0].course_id) !== Number(classes[0].course_id)) {
      return res.status(400).json({
        success: false,
        message: "This unit does not belong to the course of this class."
      });
    }

    const [lecturers] = await db.query(
      "SELECT id FROM users WHERE id = ? AND role = 'lecturer'",
      [lecturer_id]
    );

    if (!lecturers.length) {
      return res.status(404).json({ success: false, message: "Lecturer not found." });
    }

    const [existing] = await db.query(
      `
      SELECT id
      FROM class_unit_assignments
      WHERE class_id = ? AND unit_id = ?
      LIMIT 1
      `,
      [id, unit_id]
    );

    if (existing.length) {
      await db.query(
        `
        UPDATE class_unit_assignments
        SET lecturer_id = ?, status = 'Active'
        WHERE id = ?
        `,
        [lecturer_id, existing[0].id]
      );

      return res.json({
        success: true,
        message: "Lecturer assignment updated successfully."
      });
    }

    await db.query(
      `
      INSERT INTO class_unit_assignments
        (class_id, unit_id, lecturer_id, status)
      VALUES (?, ?, ?, 'Active')
      `,
      [id, unit_id, lecturer_id]
    );

    return res.status(201).json({
      success: true,
      message: "Lecturer assigned successfully."
    });
  } catch (err) {
    console.error("ASSIGN LECTURER TO UNIT ERROR:", err);
    return res.status(500).json({ success: false, message: err.message });
  }
};

// =====================================================
// REMOVE LECTURER FROM UNIT
// =====================================================
const removeLecturerFromUnit = async (req, res) => {
  try {
    const { id, unitId } = req.params;

    const [result] = await db.query(
      `
      UPDATE class_unit_assignments
      SET lecturer_id = NULL, status = 'Inactive'
      WHERE class_id = ? AND unit_id = ?
      `,
      [id, unitId]
    );

    if (!result.affectedRows) {
      return res.status(404).json({ success: false, message: "Assignment not found." });
    }

    return res.json({
      success: true,
      message: "Lecturer assignment removed successfully."
    });
  } catch (err) {
    console.error("REMOVE LECTURER FROM UNIT ERROR:", err);
    return res.status(500).json({ success: false, message: err.message });
  }
};

// =====================================================
// GET TIMETABLE FOR A CLASS
// =====================================================
const getClassTimetable = async (req, res) => {
  try {
    const { id } = req.params;

    const [classes] = await db.query(
      `
      SELECT id, class_code, stream, academic_year
      FROM classes
      WHERE id = ?
      `,
      [id]
    );

    if (!classes.length) {
      return res.status(404).json({ success: false, message: "Class not found." });
    }

    const [results] = await db.query(
      `
      SELECT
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
        t.status,
        c.class_code,
        c.stream,
        u.unit_code,
        u.unit_name,
        l.full_name AS lecturer_name
      FROM timetable t
      INNER JOIN classes c ON t.class_id = c.id
      INNER JOIN units u ON t.unit_id = u.id
      LEFT JOIN users l ON t.lecturer_id = l.id
      WHERE t.class_id = ?
        AND t.status = 'Active'
      ORDER BY
        FIELD(t.day_of_week, 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'),
        t.start_time
      `,
      [id]
    );

    return res.json({ success: true, data: results });
  } catch (err) {
    console.error("GET CLASS TIMETABLE ERROR:", err);
    return res.status(500).json({ success: false, message: err.message });
  }
};

// =====================================================
// GET TIMETABLE OPTIONS FOR A CLASS
// =====================================================
const getTimetableOptions = async (req, res) => {
  try {
    const classId = Number(req.params.id);

    if (!Number.isInteger(classId) || classId <= 0) {
      return res.status(400).json({ success: false, message: "Invalid class ID." });
    }

    const [classes] = await db.query(
      `
      SELECT id, class_code, stream, academic_year, status
      FROM classes
      WHERE id = ?
      LIMIT 1
      `,
      [classId]
    );

    if (!classes.length) {
      return res.status(404).json({ success: false, message: "Class not found." });
    }

    const selectedClass = classes[0];

    const [results] = await db.query(
      `
      SELECT
        cua.id AS assignment_id,
        cua.class_id,
        u.id AS unit_id,
        u.unit_code,
        u.unit_name,
        cua.lecturer_id,
        l.full_name AS lecturer_name
      FROM class_unit_assignments cua
      INNER JOIN units u ON cua.unit_id = u.id
      LEFT JOIN users l ON cua.lecturer_id = l.id
      WHERE cua.class_id = ?
        AND cua.status = 'Active'
        AND cua.lecturer_id IS NOT NULL
      ORDER BY u.unit_code ASC, u.unit_name ASC
      `,
      [classId]
    );

    const unique = [];
    const seen = new Set();

    for (const row of results) {
      const key = `${row.unit_id}-${row.lecturer_id}`;

      if (!seen.has(key)) {
        seen.add(key);
        unique.push({
          assignment_id: row.assignment_id,
          class_id: selectedClass.id,
          class_code: selectedClass.class_code,
          stream: selectedClass.stream,
          academic_year: selectedClass.academic_year,
          unit_id: row.unit_id,
          unit_code: row.unit_code,
          unit_name: row.unit_name,
          lecturer_id: row.lecturer_id,
          lecturer_name: row.lecturer_name
        });
      }
    }

    return res.json({ success: true, data: unique });
  } catch (err) {
    console.error("GET TIMETABLE OPTIONS ERROR:", err);
    return res.status(500).json({ success: false, message: err.message });
  }
};

// =====================================================
// CREATE TIMETABLE ENTRY
// =====================================================
const createTimetableEntry = async (req, res) => {
  try {
    const classId = Number(req.params.id);

    const {
      unit_id,
      lecturer_id,
      day_of_week,
      start_time,
      end_time,
      room,
      semester
    } = req.body;

    const validDays = [
      "Monday", "Tuesday", "Wednesday",
      "Thursday", "Friday", "Saturday"
    ];

    const validPeriods = [
      ["07:00", "09:00"],
      ["09:00", "11:00"],
      ["11:00", "13:00"],
      ["13:00", "15:00"],
      ["15:00", "17:00"]
    ];

    if (!Number.isInteger(classId) || classId <= 0) {
      return res.status(400).json({ success: false, message: "Invalid class ID." });
    }

    if (!unit_id || !lecturer_id || !day_of_week || !start_time || !end_time || !semester) {
      return res.status(400).json({
        success: false,
        message: "Unit, lecturer, day, period and semester are required."
      });
    }

    if (!validDays.includes(day_of_week)) {
      return res.status(400).json({
        success: false,
        message: "Invalid day. Select Monday to Saturday."
      });
    }

    const selectedPeriod = validPeriods.find(
      ([start, end]) =>
        String(start_time).slice(0, 5) === start &&
        String(end_time).slice(0, 5) === end
    );

    if (!selectedPeriod) {
      return res.status(400).json({
        success: false,
        message: "Select one of the five approved two-hour periods."
      });
    }

    const [classes] = await db.query(
      `
      SELECT id, class_code, stream, academic_year
      FROM classes
      WHERE id = ?
      LIMIT 1
      `,
      [classId]
    );

    if (!classes.length) {
      return res.status(404).json({ success: false, message: "Class not found." });
    }

    const selectedClass = classes[0];

    const [assignments] = await db.query(
      `
      SELECT cua.unit_id, cua.lecturer_id
      FROM class_unit_assignments cua
      INNER JOIN users l ON l.id = cua.lecturer_id
      WHERE cua.class_id = ?
        AND cua.unit_id = ?
        AND cua.lecturer_id = ?
        AND cua.status = 'Active'
        AND l.role = 'lecturer'
      LIMIT 1
      `,
      [classId, unit_id, lecturer_id]
    );

    if (!assignments.length) {
      return res.status(400).json({
        success: false,
        message: "The selected lecturer is not assigned to this unit and class."
      });
    }

    const cleanedRoom = room && String(room).trim()
      ? String(room).trim()
      : null;

    // Class conflict
    const [classConflict] = await db.query(
      `
      SELECT id FROM timetable
      WHERE class_id = ?
        AND day_of_week = ?
        AND status = 'Active'
        AND start_time < ?
        AND end_time > ?
      LIMIT 1
      `,
      [classId, day_of_week, end_time, start_time]
    );

    if (classConflict.length) {
      return res.status(409).json({
        success: false,
        message: "This class already has a lesson during that period."
      });
    }

    // Lecturer conflict
    const [lecturerConflict] = await db.query(
      `
      SELECT t.id, c.class_code, c.stream, t.start_time, t.end_time
      FROM timetable t
      INNER JOIN classes c ON c.id = t.class_id
      WHERE t.lecturer_id = ?
        AND t.day_of_week = ?
        AND t.status = 'Active'
        AND t.start_time < ?
        AND t.end_time > ?
      LIMIT 1
      `,
      [lecturer_id, day_of_week, end_time, start_time]
    );

    if (lecturerConflict.length) {
      const conflict = lecturerConflict[0];

      return res.status(409).json({
        success: false,
        message: `Lecturer is already scheduled for ${conflict.class_code} Stream ${conflict.stream} from ${conflict.start_time} to ${conflict.end_time} on ${day_of_week}.`
      });
    }

    // Room conflict
    if (cleanedRoom) {
      const [roomConflict] = await db.query(
        `
        SELECT t.id, c.class_code, c.stream
        FROM timetable t
        INNER JOIN classes c ON c.id = t.class_id
        WHERE LOWER(TRIM(t.room)) = LOWER(TRIM(?))
          AND t.day_of_week = ?
          AND t.status = 'Active'
          AND t.start_time < ?
          AND t.end_time > ?
        LIMIT 1
        `,
        [cleanedRoom, day_of_week, end_time, start_time]
      );

      if (roomConflict.length) {
        const conflict = roomConflict[0];

        return res.status(409).json({
          success: false,
          message: `Room ${cleanedRoom} is already occupied by ${conflict.class_code} Stream ${conflict.stream} on ${day_of_week}.`
        });
      }
    }

    const [result] = await db.query(
      `
      INSERT INTO timetable
      (
        class_id,
        unit_id,
        lecturer_id,
        day_of_week,
        start_time,
        end_time,
        room,
        academic_year,
        semester,
        status
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'Active')
      `,
      [
        classId,
        unit_id,
        lecturer_id,
        day_of_week,
        start_time,
        end_time,
        cleanedRoom,
        selectedClass.academic_year,
        semester
      ]
    );

    return res.status(201).json({
      success: true,
      message: "Timetable entry created successfully.",
      data: { id: result.insertId }
    });
  } catch (err) {
    console.error("CREATE TIMETABLE ERROR:", err);
    return res.status(500).json({ success: false, message: err.message });
  }
};

// =====================================================
// DELETE TIMETABLE ENTRY (SOFT DELETE)
// =====================================================
const deleteTimetableEntry = async (req, res) => {
  try {
    const { id, timetableId } = req.params;

    const [result] = await db.query(
      `
      UPDATE timetable
      SET status = 'Inactive'
      WHERE id = ?
        AND class_id = ?
        AND status = 'Active'
      `,
      [timetableId, id]
    );

    if (!result.affectedRows) {
      return res.status(404).json({
        success: false,
        message: "Timetable entry not found."
      });
    }

    return res.json({
      success: true,
      message: "Timetable entry removed successfully."
    });
  } catch (err) {
    console.error("DELETE TIMETABLE ERROR:", err);
    return res.status(500).json({ success: false, message: err.message });
  }
};

// =====================================================
// CREATE CLASS
// =====================================================
const createClass = async (req, res) => {
  try {
    const {
      classCode,
      courseId,
      level,
      stream,
      academicYear,
      status
    } = req.body;

    if (!classCode || !courseId || !level || !stream || !academicYear) {
      return res.status(400).json({
        success: false,
        message: "Class code, course, level, stream and academic year are required."
      });
    }

    const [exists] = await db.query(
      `
      SELECT id FROM classes
      WHERE class_code = ? AND stream = ?
      `,
      [classCode, stream]
    );

    if (exists.length) {
      return res.status(400).json({
        success: false,
        message: "This class and stream already exists."
      });
    }

    const [result] = await db.query(
      `
      INSERT INTO classes
        (class_code, course_id, level, stream, academic_year, status)
      VALUES (?, ?, ?, ?, ?, ?)
      `,
      [classCode, courseId, level, stream, academicYear, status || "Active"]
    );

    return res.status(201).json({
      success: true,
      message: "Class created successfully.",
      id: result.insertId
    });
  } catch (err) {
    console.error("CREATE CLASS ERROR:", err);
    return res.status(500).json({ success: false, message: err.message });
  }
};

// =====================================================
// UPDATE CLASS
// =====================================================
const updateClass = async (req, res) => {
  try {
    const { id } = req.params;
    const {
      classCode,
      courseId,
      level,
      stream,
      academicYear,
      status
    } = req.body;

    if (!classCode || !courseId || !level || !stream || !academicYear) {
      return res.status(400).json({
        success: false,
        message: "Class code, course, level, stream and academic year are required."
      });
    }

    const [exists] = await db.query(
      `
      SELECT id FROM classes
      WHERE class_code = ?
        AND stream = ?
        AND id <> ?
      `,
      [classCode, stream, id]
    );

    if (exists.length) {
      return res.status(400).json({
        success: false,
        message: "This class and stream already exists."
      });
    }

    const [result] = await db.query(
      `
      UPDATE classes
      SET
        class_code = ?,
        course_id = ?,
        level = ?,
        stream = ?,
        academic_year = ?,
        status = ?
      WHERE id = ?
      `,
      [classCode, courseId, level, stream, academicYear, status || "Active", id]
    );

    if (!result.affectedRows) {
      return res.status(404).json({ success: false, message: "Class not found." });
    }

    return res.json({ success: true, message: "Class updated successfully." });
  } catch (err) {
    console.error("UPDATE CLASS ERROR:", err);
    return res.status(500).json({ success: false, message: err.message });
  }
};

// =====================================================
// DELETE CLASS
// =====================================================
const deleteClass = async (req, res) => {
  try {
    const { id } = req.params;

    const [result] = await db.query(
      "DELETE FROM classes WHERE id = ?",
      [id]
    );

    if (!result.affectedRows) {
      return res.status(404).json({ success: false, message: "Class not found." });
    }

    return res.json({ success: true, message: "Class deleted successfully." });
  } catch (err) {
    console.error("DELETE CLASS ERROR:", err);
    return res.status(500).json({ success: false, message: err.message });
  }
};

// =====================================================
// EXPORT CONTROLLERS
// =====================================================
module.exports = {
  getClasses,
  getClassById,
  getClassUnits,
  getClassStudents,
  getClassLecturers,
  getClassTimetable,
  getTimetableOptions,
  createTimetableEntry,
  deleteTimetableEntry,
  assignLecturerToUnit,
  removeLecturerFromUnit,
  createClass,
  updateClass,
  deleteClass
};
