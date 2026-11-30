
const db = require("../config/db");

// ======================================================
// HELPERS
// ======================================================

const getRows = async (sql, params = []) => {
  const [rows] = await db.query(sql, params);
  return rows;
};

const toNumber = (value) => Number(value || 0);

const percentage = (present, absent) => {
  const total = present + absent;
  return total > 0 ? Math.round((present / total) * 100) : 0;
};

// Academic calendar:
// Semester 1: January - March
// Semester 2: May - July
// Semester 3: September - November
//
// The timetable.semester field is NOT changed.
// It represents curriculum progression, e.g. Semester 5.

const getReportingPeriod = async () => {
  const rows = await getRows(`
    SELECT
      YEAR(CURDATE()) AS academic_year,
      MONTH(CURDATE()) AS current_month,
      CASE
        WHEN MONTH(CURDATE()) BETWEEN 1 AND 3
          THEN CONCAT(YEAR(CURDATE()), '-01-01')
        WHEN MONTH(CURDATE()) BETWEEN 5 AND 7
          THEN CONCAT(YEAR(CURDATE()), '-05-01')
        WHEN MONTH(CURDATE()) BETWEEN 9 AND 11
          THEN CONCAT(YEAR(CURDATE()), '-09-01')
        ELSE NULL
      END AS start_date,
      CASE
        WHEN MONTH(CURDATE()) BETWEEN 1 AND 3
          THEN CONCAT(YEAR(CURDATE()), '-03-31')
        WHEN MONTH(CURDATE()) BETWEEN 5 AND 7
          THEN CONCAT(YEAR(CURDATE()), '-07-31')
        WHEN MONTH(CURDATE()) BETWEEN 9 AND 11
          THEN CONCAT(YEAR(CURDATE()), '-11-30')
        ELSE NULL
      END AS end_date
  `);

  return rows[0];
};

// ======================================================
// DEPARTMENT ADMIN DASHBOARD
// ======================================================

const getAdminDashboard = async (req, res) => {
  try {
    const departmentId = Number(req.user?.department_id);

    if (!departmentId) {
      return res.status(403).json({
        success: false,
        message: "Your account is not assigned to a department."
      });
    }

    const period = await getReportingPeriod();

    // --------------------------------------------------
    // 1. GENERAL DEPARTMENT STATISTICS
    // --------------------------------------------------

    const [
      classRows,
      studentRows,
      lecturerRows,
      unitRows
    ] = await Promise.all([

      getRows(`
        SELECT COUNT(*) AS total
        FROM classes c
        INNER JOIN courses co
          ON co.id = c.course_id
        WHERE co.department_id = ?
          AND c.status = 'Active'
      `, [departmentId]),

      getRows(`
        SELECT COUNT(*) AS total
        FROM students s
        INNER JOIN classes c
          ON c.class_code = s.class_name
          AND c.stream = s.stream
        INNER JOIN courses co
          ON co.id = c.course_id
        WHERE co.department_id = ?
          AND s.status = 'Active'
          AND c.status = 'Active'
      `, [departmentId]),

      getRows(`
        SELECT COUNT(*) AS total
        FROM users
        WHERE department_id = ?
          AND role = 'lecturer'
          AND is_active = 1
      `, [departmentId]),

      getRows(`
        SELECT COUNT(*) AS total
        FROM units u
        INNER JOIN courses co
          ON co.id = u.course_id
        WHERE co.department_id = ?
      `, [departmentId])

    ]);

    // --------------------------------------------------
    // 2. TODAY'S TIMETABLE AND ATTENDANCE ACTIVITY
    // --------------------------------------------------

    const classActivity = await getRows(`
      SELECT
        t.id AS timetable_id,
        c.id AS class_id,
        u.id AS unit_id,
        t.lecturer_id,

        c.class_code,
        u.unit_code,
        u.unit_name,

        l.full_name AS lecturer_name,

        t.start_time,
        t.end_time,
        t.room,

        ats.id AS session_id,
        ats.created_at AS registered_at,

        COALESCE(ar.students_marked, 0) AS students_marked,
        COALESCE(ar.present_count, 0) AS present_count,
        COALESCE(ar.absent_count, 0) AS absent_count,

        CASE
          WHEN ats.id IS NOT NULL
            AND TIME(ats.created_at) <= t.start_time
            THEN 'On Time'

          WHEN ats.id IS NOT NULL
            THEN 'Late'

          WHEN CURTIME() > t.end_time
            THEN 'Missed'

          WHEN CURTIME() < t.start_time
            THEN 'Upcoming'

          ELSE 'In Progress'
        END AS attendance_status,

        CASE
          WHEN ats.id IS NOT NULL
          THEN GREATEST(
            TIMESTAMPDIFF(
              MINUTE,
              TIMESTAMP(CURDATE(), t.start_time),
              ats.created_at
            ),
            0
          )
          ELSE 0
        END AS minutes_late

      FROM timetable t

      INNER JOIN classes c
        ON c.id = t.class_id

      INNER JOIN courses co
        ON co.id = c.course_id

      INNER JOIN units u
        ON u.id = t.unit_id

      LEFT JOIN users l
        ON l.id = t.lecturer_id
        AND l.role = 'lecturer'

      LEFT JOIN attendance_sessions ats
        ON ats.class_id = t.class_id
        AND ats.unit_id = t.unit_id
        AND ats.lecturer_id = t.lecturer_id
        AND ats.session_date = CURDATE()

      LEFT JOIN (
        SELECT
          session_id,
          COUNT(*) AS students_marked,
          SUM(
            CASE WHEN LOWER(status) = 'present'
              THEN 1 ELSE 0 END
          ) AS present_count,
          SUM(
            CASE WHEN LOWER(status) = 'absent'
              THEN 1 ELSE 0 END
          ) AS absent_count
        FROM attendance_records
        GROUP BY session_id
      ) ar
        ON ar.session_id = ats.id

      WHERE co.department_id = ?
        AND c.status = 'Active'
        AND t.status = 'Active'
        AND t.day_of_week = DAYNAME(CURDATE())

      ORDER BY t.start_time ASC
    `, [departmentId]);

    // --------------------------------------------------
    // 3. DAILY REPORT
    // --------------------------------------------------

    const scheduledClasses = classActivity.length;

    const conductedClasses = classActivity.filter(
      item => item.session_id !== null
    ).length;

    const missedClasses = classActivity.filter(
      item => item.attendance_status === 'Missed'
    ).length;

    const pendingClasses = classActivity.filter(
      item =>
        item.attendance_status === 'Upcoming' ||
        item.attendance_status === 'In Progress'
    ).length;

    const todayPresent = classActivity.reduce(
      (total, item) => total + toNumber(item.present_count),
      0
    );

    const todayAbsent = classActivity.reduce(
      (total, item) => total + toNumber(item.absent_count),
      0
    );

    const todayAttendancePercentage = percentage(
      todayPresent,
      todayAbsent
    );

    // --------------------------------------------------
    // 4. CURRENT MODULE / SEMESTER REPORT
    // --------------------------------------------------

    let semesterReport = {
      academic_year: period.academic_year,
      semester: null,
      period_start: period.start_date,
      period_end: period.end_date,
      weekly_timetable_slots: 0,
      sessions_conducted: 0,
      students_present: 0,
      students_absent: 0,
      attendance_percentage: 0,
      missed_classes: 0,
      missed_classes_tracked: false
    };

    // April, August and December are outside the
    // institution's three reporting periods.

    if (period.start_date && period.end_date) {

      // Find the latest module configured for this
      // department in the current academic year.

      const moduleRows = await getRows(`
        SELECT t.semester
        FROM timetable t
        INNER JOIN classes c
          ON c.id = t.class_id
        INNER JOIN courses co
          ON co.id = c.course_id
        WHERE co.department_id = ?
          AND t.academic_year = ?
          AND t.status = 'Active'
        ORDER BY t.created_at DESC
        LIMIT 1
      `, [departmentId, period.academic_year]);

      const currentModule = moduleRows[0]?.semester || null;

      semesterReport.semester = currentModule;

      if (currentModule) {

        // Count timetable slots for the current module.

        const slotRows = await getRows(`
          SELECT COUNT(*) AS total
          FROM timetable t
          INNER JOIN classes c
            ON c.id = t.class_id
          INNER JOIN courses co
            ON co.id = c.course_id
          WHERE co.department_id = ?
            AND t.academic_year = ?
            AND t.semester = ?
            AND t.status = 'Active'
        `, [
          departmentId,
          period.academic_year,
          currentModule
        ]);

        // Count actual sessions and attendance records.

        const attendanceRows = await getRows(`
          SELECT
            COUNT(DISTINCT ats.id) AS sessions_conducted,

            COALESCE(SUM(ar.present_count), 0)
              AS students_present,

            COALESCE(SUM(ar.absent_count), 0)
              AS students_absent

          FROM attendance_sessions ats

          INNER JOIN classes c
            ON c.id = ats.class_id

          INNER JOIN courses co
            ON co.id = c.course_id

          INNER JOIN timetable t
            ON t.class_id = ats.class_id
            AND t.unit_id = ats.unit_id
            AND t.lecturer_id = ats.lecturer_id
            AND t.academic_year = ?
            AND t.semester = ?
            AND t.status = 'Active'
            AND t.day_of_week = DAYNAME(ats.session_date)

          LEFT JOIN (
            SELECT
              session_id,
              SUM(
                CASE WHEN LOWER(status) = 'present'
                  THEN 1 ELSE 0 END
              ) AS present_count,
              SUM(
                CASE WHEN LOWER(status) = 'absent'
                  THEN 1 ELSE 0 END
              ) AS absent_count
            FROM attendance_records
            GROUP BY session_id
          ) ar
            ON ar.session_id = ats.id

          WHERE co.department_id = ?
            AND ats.session_date BETWEEN ? AND ?

        `, [
          period.academic_year,
          currentModule,
          departmentId,
          period.start_date,
          period.end_date
        ]);

        // Calculate missed classes by comparing scheduled
        // timetable dates with actual attendance sessions.
        //
        // This does not account for holidays or closures.

        const missedRows = await getRows(`
          WITH RECURSIVE calendar_dates AS (
            SELECT CAST(? AS DATE) AS scheduled_date

            UNION ALL

            SELECT DATE_ADD(scheduled_date, INTERVAL 1 DAY)
            FROM calendar_dates
            WHERE scheduled_date < CAST(? AS DATE)
          )

          SELECT COUNT(*) AS missed_classes

          FROM calendar_dates d

          INNER JOIN timetable t
            ON t.day_of_week = DAYNAME(d.scheduled_date)
            AND t.academic_year = ?
            AND t.semester = ?
            AND t.status = 'Active'

          INNER JOIN classes c
            ON c.id = t.class_id

          INNER JOIN courses co
            ON co.id = c.course_id

          LEFT JOIN attendance_sessions ats
            ON ats.class_id = t.class_id
            AND ats.unit_id = t.unit_id
            AND ats.lecturer_id = t.lecturer_id
            AND ats.session_date = d.scheduled_date

          WHERE co.department_id = ?
            AND ats.id IS NULL
            AND d.scheduled_date < CURDATE()
        `, [
          period.start_date,
          period.end_date,
          period.academic_year,
          currentModule,
          departmentId
        ]);

        const attendance = attendanceRows[0] || {};

        const modulePresent = toNumber(
          attendance.students_present
        );

        const moduleAbsent = toNumber(
          attendance.students_absent
        );

        semesterReport = {
          academic_year: period.academic_year,
          semester: currentModule,
          period_start: period.start_date,
          period_end: period.end_date,

          weekly_timetable_slots: toNumber(
            slotRows[0]?.total
          ),

          sessions_conducted: toNumber(
            attendance.sessions_conducted
          ),

          students_present: modulePresent,
          students_absent: moduleAbsent,

          attendance_percentage: percentage(
            modulePresent,
            moduleAbsent
          ),

          missed_classes: toNumber(
            missedRows[0]?.missed_classes
          ),

          missed_classes_tracked: true
        };
      }
    }

    // --------------------------------------------------
    // 5. FINAL RESPONSE
    // --------------------------------------------------

    return res.json({
      success: true,

      summary: {
        total_classes: toNumber(classRows[0]?.total),
        total_students: toNumber(studentRows[0]?.total),
        total_lecturers: toNumber(lecturerRows[0]?.total),
        total_units: toNumber(unitRows[0]?.total),

        today_sessions: conductedClasses,
        today_present: todayPresent,
        today_absent: todayAbsent,
        today_attendance_percentage: todayAttendancePercentage
      },

      daily_report: {
        report_date: new Date().toISOString().slice(0, 10),
        scheduled_classes: scheduledClasses,
        conducted_classes: conductedClasses,
        missed_classes: missedClasses,
        pending_classes: pendingClasses,
        students_present: todayPresent,
        students_absent: todayAbsent,
        attendance_percentage: todayAttendancePercentage
      },

      semester_report: semesterReport,

      recent_activity: [],

      class_activity: classActivity
    });

  } catch (error) {
    console.error("GET ADMIN DASHBOARD ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to load Admin dashboard.",
      error: process.env.NODE_ENV === "development"
        ? error.message
        : undefined
    });
  }
};


// ======================================================
// SUPER ADMIN DASHBOARD
// ======================================================

const getSuperAdminDashboard = async (req, res) => {
  try {
    const [
      departmentRows,
      adminRows,
      lecturerRows,
      studentRows,
      departments
    ] = await Promise.all([

      getRows(`
        SELECT COUNT(*) AS total
        FROM departments
      `),

      getRows(`
        SELECT COUNT(*) AS total
        FROM users
        WHERE role = 'admin'
      `),

      getRows(`
        SELECT COUNT(*) AS total
        FROM users
        WHERE role = 'lecturer'
          AND is_active = 1
      `),

      getRows(`
        SELECT COUNT(*) AS total
        FROM students
      `),

      getRows(`
        SELECT
          d.id,
          d.name,
          d.code,
          d.created_at,
          COUNT(u.id) AS administrator_count

        FROM departments d

        LEFT JOIN users u
          ON u.department_id = d.id
          AND u.role = 'admin'

        GROUP BY
          d.id,
          d.name,
          d.code,
          d.created_at

        ORDER BY d.name ASC
      `)

    ]);

    return res.json({
      success: true,

      summary: {
        total_departments: toNumber(
          departmentRows[0]?.total
        ),

        total_department_admins: toNumber(
          adminRows[0]?.total
        ),

        total_lecturers: toNumber(
          lecturerRows[0]?.total
        ),

        total_students: toNumber(
          studentRows[0]?.total
        )
      },

      departments: departments.map(department => ({
        ...department,
        administrator_count: toNumber(
          department.administrator_count
        )
      }))
    });

  } catch (error) {
    console.error("GET SUPER ADMIN DASHBOARD ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to load Super Admin dashboard."
    });
  }
};


// ======================================================
// EXPORT
// ======================================================

module.exports = {
  getAdminDashboard,
  getSuperAdminDashboard
};
