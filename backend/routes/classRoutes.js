const express = require("express");

const router = express.Router();

const {
  getClasses,
  getClassById,
  getClassStudents,
  getClassUnits,
  getClassLecturers,
  getClassTimetable,
  getTimetableOptions,
  createTimetableEntry,
  deleteTimetableEntry,
  assignLecturerToUnit,
  removeLecturerFromUnit,
  createClass,
  updateClass,
  deleteClass,
} = require("../controllers/classController");


// =====================================================
// CLASS LIST
// =====================================================

router.get("/", getClasses);


// =====================================================
// CLASS STUDENTS
// =====================================================

router.get("/:id/students", getClassStudents);


// =====================================================
// CLASS UNITS
// =====================================================

router.get("/:id/units", getClassUnits);


// =====================================================
// CLASS LECTURERS
// =====================================================

router.get("/:id/lecturers", getClassLecturers);


// =====================================================
// CLASS TIMETABLE
// =====================================================

// View weekly timetable
router.get("/:id/timetable", getClassTimetable);

// Get units/lecturers available for timetable
router.get("/:id/timetable-options", getTimetableOptions);

// Add timetable entry
router.post("/:id/timetable", createTimetableEntry);

// Remove timetable entry
router.delete(
  "/:id/timetable/:timetableId",
  deleteTimetableEntry
);


// =====================================================
// UNIT / LECTURER ASSIGNMENT
// =====================================================

router.put(
  "/:id/units/assign",
  assignLecturerToUnit
);

router.delete(
  "/:id/units/:unitId/assign",
  removeLecturerFromUnit
);


// =====================================================
// CREATE / UPDATE / DELETE CLASS
// =====================================================

router.post("/", createClass);

router.put("/:id", updateClass);

router.delete("/:id", deleteClass);


// =====================================================
// SINGLE CLASS
// =====================================================

router.get("/:id", getClassById);


module.exports = router;