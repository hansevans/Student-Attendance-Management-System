
const db = require("../config/db");

// =======================================
// NAIROBI DATE/TIME HELPERS
// =======================================
const getNairobiDateTime = () => {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Africa/Nairobi",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
  }).formatToParts(new Date());

  const value = (type) =>
    parts.find((part) => part.type === type).value;

  return {
    date: `${value("year")}-${value("month")}-${value("day")}`,
    time: `${value("hour")}:${value("minute")}:${value("second")}`,
  };
};

// =======================================
// ATTENDANCE TIME RESTRICTION
// Allowed: 07:00 - 18:00 Nairobi time
// =======================================
const isAttendanceAllowed = () => {
  const { time } = getNairobiDateTime();
  return time >= "07:00:00" && time < "18:00:00";
};

// =======================================
// SAVE ATTENDANCE
// =======================================
const saveAttendance = async (req, res) => {
  let connection;

  try {
    if (!isAttendanceAllowed()) {
      return res.status(403).json({
        success: false,
        message:
          "Attendance is closed. You can only take attendance between 7:00 AM and 6:00 PM East Africa Time.",
      });
    }

    const {
      class_id,
      unit_id,
      lecturer_id,
      records,
      start_time,
      end_time,
    } = req.body;

    if (!class_id || !unit_id || !lecturer_id) {
      return res.status(400).json({
        success: false,
        message: "Class, unit and lecturer are required.",
      });
    }

    if (!Array.isArray(records) || records.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Attendance records are required.",
      });
    }

    const [classes] = await db.query(
      `SELECT id, class_code, stream FROM classes WHERE id = ?`,
      [class_id]
    );

    if (!classes.length) {
      return res.status(404).json({
        success: false,
        message: "Class not found.",
      });
    }

    const [units] = await db.query(
      `SELECT id, unit_code, unit_name FROM units WHERE id = ?`,
      [unit_id]
    );

    if (!units.length) {
      return res.status(404).json({
        success: false,
        message: "Unit not found.",
      });
    }

    const [lecturers] = await db.query(
      `SELECT id, full_name, email
       FROM users
       WHERE id = ? AND role = 'lecturer'`,
      [lecturer_id]
    );

    if (!lecturers.length) {
      return res.status(404).json({
        success: false,
        message: "Lecturer not found.",
      });
    }

    const [assignments] = await db.query(
      `SELECT id
       FROM class_unit_assignments
       WHERE class_id = ?
         AND unit_id = ?
         AND lecturer_id = ?
         AND status = 'Active'`,
      [class_id, unit_id, lecturer_id]
    );

    if (!assignments.length) {
      return res.status(403).json({
        success: false,
        message:
          "You are not assigned to teach this unit for this class.",
      });
    }

    // Validate all records before starting the transaction.
    const studentIds = records.map((record) =>
      Number(record.student_id)
    );

    if (
      studentIds.some((id) => !Number.isInteger(id) || id <= 0) ||
      new Set(studentIds).size !== studentIds.length ||
      records.some(
        (record) => !["Present", "Absent"].includes(record.status)
      )
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid or duplicate attendance records.",
      });
    }

    connection = await db.getConnection();
    await connection.beginTransaction();

    const { date } = getNairobiDateTime();

    const [sessionResult] = await connection.query(
      `INSERT INTO attendance_sessions
       (class_id, unit_id, lecturer_id, session_date, start_time, end_time)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [
        class_id,
        unit_id,
        lecturer_id,
        date,
        start_time || null,
        end_time || null,
      ]
    );

    const session_id = sessionResult.insertId;

    for (const record of records) {
      const [students] = await connection.query(
        `SELECT s.id
         FROM students s
         INNER JOIN classes c
           ON s.class_name = c.class_code
          AND s.stream = c.stream
         WHERE s.id = ? AND c.id = ?`,
        [record.student_id, class_id]
      );

      if (!students.length) {
        throw new Error(
          `Student ${record.student_id} does not belong to this class.`
        );
      }

      await connection.query(
        `INSERT INTO attendance_records
         (session_id, student_id, class_id, unit_id, lecturer_id, attendance_date, status)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [
          session_id,
          record.student_id,
          class_id,
          unit_id,
          lecturer_id,
          date,
          record.status,
        ]
      );
    }

    await connection.commit();

    return res.status(201).json({
      success: true,
      message: "Attendance saved successfully.",
      session_id,
    });
  } catch (error) {
    if (connection) {
      try {
        await connection.rollback();
      } catch (rollbackError) {
        console.error("ROLLBACK ERROR:", rollbackError);
      }
    }

    console.error("SAVE ATTENDANCE ERROR:", error);

    return res.status(500).json({
      success: false,
      message: error.message || "Failed to save attendance.",
    });
  } finally {
    if (connection) connection.release();
  }
};

// =======================================
// EDIT SAME-DAY ATTENDANCE REGISTER
// =======================================
const editAttendance = async (req, res) => {
  let connection;

  try {
    const { sessionId } = req.params;
    const { lecturer_id, records } = req.body;

    if (
      !sessionId ||
      !Number.isInteger(Number(sessionId)) ||
      Number(sessionId) <= 0 ||
      !lecturer_id ||
      !Number.isInteger(Number(lecturer_id)) ||
      Number(lecturer_id) <= 0
    ) {
      return res.status(400).json({
        success: false,
        message: "A valid session ID and lecturer ID are required.",
      });
    }

    if (!Array.isArray(records) || records.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Attendance records are required.",
      });
    }

    const studentIds = records.map((record) =>
      Number(record.student_id)
    );

    if (
      studentIds.some((id) => !Number.isInteger(id) || id <= 0) ||
      new Set(studentIds).size !== studentIds.length ||
      records.some(
        (record) => !["Present", "Absent"].includes(record.status)
      )
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid or duplicate attendance records.",
      });
    }

    connection = await db.getConnection();
    await connection.beginTransaction();

    // Lock the session and retrieve its date in YYYY-MM-DD format.
    const [sessions] = await connection.query(
      `SELECT
          id,
          class_id,
          unit_id,
          lecturer_id,
          DATE_FORMAT(session_date, '%Y-%m-%d') AS session_date
       FROM attendance_sessions
       WHERE id = ?
       FOR UPDATE`,
      [sessionId]
    );

    if (!sessions.length) {
      await connection.rollback();
      return res.status(404).json({
        success: false,
        message: "Attendance register not found.",
      });
    }

    const session = sessions[0];

    // Verify lecturer ownership.
    if (Number(session.lecturer_id) !== Number(lecturer_id)) {
      await connection.rollback();
      return res.status(403).json({
        success: false,
        message: "You cannot edit another lecturer's register.",
      });
    }

    // Only allow editing on the original recording date.
    const { date: today } = getNairobiDateTime();
    const sessionDate = session.session_date;

    if (sessionDate !== today) {
      await connection.rollback();
      return res.status(403).json({
        success: false,
        message:
          "This register is locked. Only registers recorded today can be edited.",
      });
    }

    // Verify the lecturer's active assignment.
    const [assignments] = await connection.query(
      `SELECT id
       FROM class_unit_assignments
       WHERE class_id = ?
         AND unit_id = ?
         AND lecturer_id = ?
         AND status = 'Active'`,
      [session.class_id, session.unit_id, lecturer_id]
    );

    if (!assignments.length) {
      await connection.rollback();
      return res.status(403).json({
        success: false,
        message:
          "You are no longer assigned to this class and unit.",
      });
    }

    // Confirm every submitted student already exists in this session.
    const [existingRecords] = await connection.query(
      `SELECT id, student_id
       FROM attendance_records
       WHERE session_id = ?`,
      [sessionId]
    );

    const existingStudentIds = new Set(
      existingRecords.map((row) => Number(row.student_id))
    );

    if (
      existingStudentIds.size !== studentIds.length ||
      studentIds.some((id) => !existingStudentIds.has(id))
    ) {
      await connection.rollback();
      return res.status(400).json({
        success: false,
        message:
          "The submitted students do not match this register.",
      });
    }

    // Update existing attendance records only.
    for (const record of records) {
      await connection.query(
        `UPDATE attendance_records
         SET status = ?
         WHERE session_id = ? AND student_id = ?`,
        [record.status, sessionId, Number(record.student_id)]
      );
    }

    await connection.commit();

    return res.json({
      success: true,
      message: "Attendance register updated successfully.",
      session_id: Number(sessionId),
    });
  } catch (error) {
    if (connection) {
      try {
        await connection.rollback();
      } catch (rollbackError) {
        console.error(
          "EDIT ATTENDANCE ROLLBACK ERROR:",
          rollbackError
        );
      }
    }

    console.error("EDIT ATTENDANCE ERROR:", error);

    return res.status(500).json({
      success: false,
      message:
        error.message || "Failed to update attendance register.",
    });
  } finally {
    if (connection) connection.release();
  }
};

// =======================================
// GET RAW ATTENDANCE
// =======================================
const getAttendance = async (req, res) => {
  try {
    const { class_id, unit_id, lecturer_id, date } = req.query;

    let query = `
      SELECT
        ar.id,
        ar.session_id,
        ar.student_id,
        ar.class_id,
        ar.unit_id,
        ar.lecturer_id,
        ar.attendance_date,
        ar.status,
        ses.start_time,
        ses.end_time,
        s.admission_number,
        CONCAT(s.first_name, ' ', s.last_name) AS full_name,
        s.first_name,
        s.last_name,
        s.stream,
        c.class_code,
        u.unit_code,
        u.unit_name,
        l.full_name AS lecturer_name
      FROM attendance_records ar
      LEFT JOIN attendance_sessions ses ON ar.session_id = ses.id
      INNER JOIN students s ON ar.student_id = s.id
      INNER JOIN classes c ON ar.class_id = c.id
      INNER JOIN units u ON ar.unit_id = u.id
      LEFT JOIN users l ON ar.lecturer_id = l.id
      WHERE 1 = 1
    `;

    const params = [];

    if (class_id) {
      query += ` AND ar.class_id = ?`;
      params.push(class_id);
    }

    if (unit_id) {
      query += ` AND ar.unit_id = ?`;
      params.push(unit_id);
    }

    if (lecturer_id) {
      query += ` AND ar.lecturer_id = ?`;
      params.push(lecturer_id);
    }

    if (date) {
      query += ` AND ar.attendance_date = ?`;
      params.push(date);
    }

    query += `
      ORDER BY ar.attendance_date DESC,
               ar.session_id DESC,
               s.first_name ASC,
               s.last_name ASC
    `;

    const [rows] = await db.query(query, params);

    return res.json({ success: true, data: rows });
  } catch (error) {
    console.error("GET ATTENDANCE ERROR:", error);

    return res.status(500).json({
      success: false,
      message: error.message || "Failed to load attendance records.",
    });
  }
};

// =======================================
// GET CLASS + UNIT ATTENDANCE SUMMARY
// =======================================
const getClassAttendanceSummary = async (req, res) => {
  try {
    const { class_id, unit_id } = req.query;

    if (!class_id || !unit_id) {
      return res.status(400).json({
        success: false,
        message: "Class ID and Unit ID are required.",
      });
    }

    const [classes] = await db.query(
      `SELECT id, class_code, stream FROM classes WHERE id = ?`,
      [class_id]
    );

    if (!classes.length) {
      return res.status(404).json({
        success: false,
        message: "Class not found.",
      });
    }

    const [units] = await db.query(
      `SELECT id, unit_code, unit_name FROM units WHERE id = ?`,
      [unit_id]
    );

    if (!units.length) {
      return res.status(404).json({
        success: false,
        message: "Unit not found.",
      });
    }

    const [rows] = await db.query(
      `SELECT
         ar.student_id,
         s.admission_number,
         CONCAT(s.first_name, ' ', s.last_name) AS full_name,
         s.first_name,
         s.last_name,
         s.stream,
         COUNT(ar.id) AS total_classes,
         SUM(CASE WHEN ar.status = 'Present' THEN 1 ELSE 0 END) AS present,
         SUM(CASE WHEN ar.status = 'Absent' THEN 1 ELSE 0 END) AS absent
       FROM attendance_records ar
       INNER JOIN students s ON ar.student_id = s.id
       WHERE ar.class_id = ? AND ar.unit_id = ?
       GROUP BY ar.student_id, s.admission_number,
                s.first_name, s.last_name, s.stream
       ORDER BY s.first_name ASC, s.last_name ASC`,
      [class_id, unit_id]
    );

    const data = rows.map((student) => {
      const present = Number(student.present || 0);
      const absent = Number(student.absent || 0);
      const total = Number(student.total_classes || 0);

      return {
        student_id: student.student_id,
        admission_number: student.admission_number,
        full_name:
          student.full_name ||
          `${student.first_name || ""} ${student.last_name || ""}`.trim(),
        stream: student.stream,
        present,
        absent,
        total_classes: total,
        attendance_percentage:
          total > 0 ? Math.round((present / total) * 100) : 0,
      };
    });

    const total_students = data.length;
    const present = data.reduce((sum, item) => sum + item.present, 0);
    const absent = data.reduce((sum, item) => sum + item.absent, 0);
    const total_records = present + absent;

    return res.json({
      success: true,
      class: classes[0],
      unit: units[0],
      summary: {
        total_students,
        present,
        absent,
        attendance_percentage:
          total_records > 0
            ? Math.round((present / total_records) * 100)
            : 0,
      },
      data,
    });
  } catch (error) {
    console.error("GET CLASS ATTENDANCE SUMMARY ERROR:", error);

    return res.status(500).json({
      success: false,
      message:
        error.message || "Failed to load class attendance summary.",
    });
  }
};

// =======================================
// GET STUDENT ATTENDANCE HISTORY
// =======================================
const getStudentAttendanceHistory = async (req, res) => {
  try {
    const { student_id, class_id, unit_id } = req.query;

    if (!student_id) {
      return res.status(400).json({
        success: false,
        message: "Student ID is required.",
      });
    }

    let query = `
      SELECT
        ar.id,
        ar.session_id,
        ar.attendance_date,
        ar.status,
        ar.class_id,
        ar.unit_id,
        ses.start_time,
        ses.end_time,
        c.class_code,
        u.unit_code,
        u.unit_name,
        s.admission_number,
        CONCAT(s.first_name, ' ', s.last_name) AS full_name,
        s.first_name,
        s.last_name,
        s.stream
      FROM attendance_records ar
      LEFT JOIN attendance_sessions ses ON ar.session_id = ses.id
      INNER JOIN students s ON ar.student_id = s.id
      INNER JOIN classes c ON ar.class_id = c.id
      INNER JOIN units u ON ar.unit_id = u.id
      WHERE ar.student_id = ?
    `;

    const params = [student_id];

    if (class_id) {
      query += ` AND ar.class_id = ?`;
      params.push(class_id);
    }

    if (unit_id) {
      query += ` AND ar.unit_id = ?`;
      params.push(unit_id);
    }

    query += ` ORDER BY ar.attendance_date DESC, ar.session_id DESC`;

    const [rows] = await db.query(query, params);

    return res.json({ success: true, data: rows });
  } catch (error) {
    console.error("GET STUDENT ATTENDANCE HISTORY ERROR:", error);

    return res.status(500).json({
      success: false,
      message:
        error.message || "Failed to load student attendance history.",
    });
  }
};

// =======================================
// VALIDATE REPORT DATE
// =======================================
const isValidDate = (value) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value || "")) return false;

  const date = new Date(`${value}T00:00:00Z`);

  return (
    !Number.isNaN(date.getTime()) &&
    date.toISOString().slice(0, 10) === value
  );
};

// =======================================
// BUILD LECTURER TIMETABLE COMPLIANCE
// =======================================
const getTimetableCompliance = async ({
  class_id,
  unit_id,
  lecturer_id,
  start_date,
  end_date,
}) => {
  const [timetableRows] = await db.query(
    `SELECT
       id,
       class_id,
       unit_id,
       lecturer_id,
       day_of_week,
       start_time,
       end_time
     FROM timetable
     WHERE class_id = ?
       AND unit_id = ?
       AND lecturer_id = ?
       AND status = 'Active'`,
    [class_id, unit_id, lecturer_id]
  );

  const [actualSessions] = await db.query(
    `SELECT
       id,
       class_id,
       unit_id,
       lecturer_id,
       DATE_FORMAT(session_date, '%Y-%m-%d') AS session_date,
       start_time,
       end_time
     FROM attendance_sessions
     WHERE class_id = ?
       AND unit_id = ?
       AND lecturer_id = ?
       AND session_date >= ?
       AND session_date <= ?`,
    [class_id, unit_id, lecturer_id, start_date, end_date]
  );

  const actualSessionDates = new Set(
    actualSessions.map((session) => session.session_date)
  );

  const weekdayNames = [
    "Sunday",
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday",
    "Saturday",
  ];

  const now = getNairobiDateTime();
  const nowKey = `${now.date} ${now.time}`;

  const sessions = [];

  // Iterate calendar dates using UTC to avoid server timezone differences.
  const current = new Date(`${start_date}T00:00:00Z`);
  const finalDate = new Date(`${end_date}T00:00:00Z`);

  while (current <= finalDate) {
    const date = current.toISOString().slice(0, 10);
    const weekday = weekdayNames[current.getUTCDay()];

    for (const timetable of timetableRows) {
      if (timetable.day_of_week !== weekday) continue;

      const scheduledStart = String(timetable.start_time).slice(0, 8);
      const scheduledEnd = String(timetable.end_time).slice(0, 8);

      const hasRegister = actualSessionDates.has(date);
      const scheduledEndKey = `${date} ${scheduledEnd}`;

      let status;

      if (hasRegister) {
        status = "Attended";
      } else if (scheduledEndKey > nowKey) {
        status = "Pending";
      } else {
        status = "Missed";
      }

      sessions.push({
        timetable_id: timetable.id,
        date,
        day: weekday,
        start_time: scheduledStart,
        end_time: scheduledEnd,
        status,
        note:
          status === "Missed"
            ? "No attendance register recorded"
            : status === "Attended"
              ? "Attendance register recorded"
              : "Scheduled session has not ended",
      });
    }

    current.setUTCDate(current.getUTCDate() + 1);
  }

  sessions.sort((a, b) => {
    const first = `${a.date} ${a.start_time}`;
    const second = `${b.date} ${b.start_time}`;
    return first.localeCompare(second);
  });

  const expected_sessions = sessions.length;
  const attended_sessions = sessions.filter(
    (session) => session.status === "Attended"
  ).length;
  const missed_sessions = sessions.filter(
    (session) => session.status === "Missed"
  ).length;
  const pending_sessions = sessions.filter(
    (session) => session.status === "Pending"
  ).length;

  // Pending sessions are excluded from the compliance denominator.
  const completedScheduledSessions =
    attended_sessions + missed_sessions;

  const compliance_percentage =
    completedScheduledSessions > 0
      ? Math.round(
          (attended_sessions / completedScheduledSessions) * 100
        )
      : 0;

  return {
    summary: {
      expected_sessions,
      attended_sessions,
      missed_sessions,
      pending_sessions,
      compliance_percentage,
    },
    sessions,
  };
};

// =======================================
// GET ATTENDANCE REPORT
// =======================================
const getAttendanceReport = async (req, res) => {
  try {
    const {
      class_id,
      unit_id,
      lecturer_id,
      start_date,
      end_date,
    } = req.query;

    if (!class_id || !unit_id) {
      return res.status(400).json({
        success: false,
        message: "Class ID and Unit ID are required.",
      });
    }

    if (!lecturer_id) {
      return res.status(400).json({
        success: false,
        message: "Lecturer ID is required for timetable reporting.",
      });
    }

    if (!start_date || !end_date) {
      return res.status(400).json({
        success: false,
        message:
          "Select both a start date and an end date to generate the timetable report.",
      });
    }

    if (!isValidDate(start_date) || !isValidDate(end_date)) {
      return res.status(400).json({
        success: false,
        message: "Invalid reporting dates.",
      });
    }

    if (start_date > end_date) {
      return res.status(400).json({
        success: false,
        message: "Start date cannot be after end date.",
      });
    }

    const [classes] = await db.query(
      `SELECT id, class_code, stream FROM classes WHERE id = ?`,
      [class_id]
    );

    if (!classes.length) {
      return res.status(404).json({
        success: false,
        message: "Class not found.",
      });
    }

    const [units] = await db.query(
      `SELECT id, unit_code, unit_name FROM units WHERE id = ?`,
      [unit_id]
    );

    if (!units.length) {
      return res.status(404).json({
        success: false,
        message: "Unit not found.",
      });
    }

    const [lecturers] = await db.query(
      `SELECT id, full_name
       FROM users
       WHERE id = ? AND role = 'lecturer'`,
      [lecturer_id]
    );

    if (!lecturers.length) {
      return res.status(404).json({
        success: false,
        message: "Lecturer not found.",
      });
    }

    // ===================================
    // STUDENT ATTENDANCE REPORT
    // ===================================
    const [rows] = await db.query(
      `SELECT
         ar.student_id,
         s.admission_number,
         CONCAT(s.first_name, ' ', s.last_name) AS full_name,
         s.first_name,
         s.last_name,
         s.stream,
         COUNT(ar.id) AS total_classes,
         SUM(CASE WHEN ar.status = 'Present' THEN 1 ELSE 0 END) AS present,
         SUM(CASE WHEN ar.status = 'Absent' THEN 1 ELSE 0 END) AS absent
       FROM attendance_records ar
       INNER JOIN students s ON ar.student_id = s.id
       WHERE ar.class_id = ?
         AND ar.unit_id = ?
         AND ar.lecturer_id = ?
         AND ar.attendance_date >= ?
         AND ar.attendance_date <= ?
       GROUP BY ar.student_id, s.admission_number,
                s.first_name, s.last_name, s.stream
       ORDER BY s.first_name ASC, s.last_name ASC`,
      [class_id, unit_id, lecturer_id, start_date, end_date]
    );

    const data = rows.map((student) => {
      const present = Number(student.present || 0);
      const absent = Number(student.absent || 0);
      const total = Number(student.total_classes || 0);

      return {
        student_id: student.student_id,
        admission_number: student.admission_number,
        full_name:
          student.full_name ||
          `${student.first_name || ""} ${student.last_name || ""}`.trim(),
        stream: student.stream,
        present,
        absent,
        total_classes: total,
        attendance_percentage:
          total > 0 ? Math.round((present / total) * 100) : 0,
      };
    });

    const total_students = data.length;
    const total_present = data.reduce((sum, item) => sum + item.present, 0);
    const total_absent = data.reduce((sum, item) => sum + item.absent, 0);
    const total_attendance = total_present + total_absent;

    // Count actual sessions directly from attendance_sessions.
    const [sessionRows] = await db.query(
      `SELECT COUNT(*) AS total_sessions
       FROM attendance_sessions
       WHERE class_id = ?
         AND unit_id = ?
         AND lecturer_id = ?
         AND session_date >= ?
         AND session_date <= ?`,
      [class_id, unit_id, lecturer_id, start_date, end_date]
    );

    const total_sessions = Number(
      sessionRows[0]?.total_sessions || 0
    );

    // ===================================
    // TIMETABLE COMPLIANCE
    // ===================================
    const timetableCompliance = await getTimetableCompliance({
      class_id,
      unit_id,
      lecturer_id,
      start_date,
      end_date,
    });

    return res.json({
      success: true,
      class: classes[0],
      unit: units[0],
      lecturer: lecturers[0],

      filters: {
        start_date,
        end_date,
      },

      summary: {
        total_students,
        total_sessions,
        present: total_present,
        absent: total_absent,
        attendance_percentage:
          total_attendance > 0
            ? Math.round((total_present / total_attendance) * 100)
            : 0,
      },

      data,

      timetable_compliance: timetableCompliance,
    });
  } catch (error) {
    console.error("GET ATTENDANCE REPORT ERROR:", error);

    return res.status(500).json({
      success: false,
      message:
        error.message || "Failed to generate attendance report.",
    });
  }
};

// =======================================
// EXPORT
// =======================================
module.exports = {
  saveAttendance,
  editAttendance,
  getAttendance,
  getClassAttendanceSummary,
  getStudentAttendanceHistory,
  getAttendanceReport,
};
