
const express = require("express");

const router = express.Router();

const {
  saveAttendance,
  editAttendance,
  getAttendance,
  getClassAttendanceSummary,
  getStudentAttendanceHistory,
  getAttendanceReport,
} = require("../controllers/attendanceController");

// =======================================
// SAVE NEW ATTENDANCE
// =======================================
router.post("/", saveAttendance);

// =======================================
// EDIT EXISTING ATTENDANCE REGISTER
// =======================================
router.put("/:sessionId", editAttendance);

// =======================================
// GET RAW ATTENDANCE
// =======================================
router.get("/", getAttendance);

// =======================================
// GET CLASS + UNIT SUMMARY
// =======================================
router.get("/class-summary", getClassAttendanceSummary);

// =======================================
// GET STUDENT HISTORY
// =======================================
router.get("/student-history", getStudentAttendanceHistory);

// =======================================
// GET ATTENDANCE REPORT
// =======================================
router.get("/report", getAttendanceReport);

module.exports = router;
