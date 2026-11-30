
const express = require("express");

const router = express.Router();

const lecturerController = require("../controllers/lecturerController");
const authController = require("../controllers/authController");

// =====================================
// GET ALL LECTURERS
// =====================================
router.get("/", lecturerController.getLecturers);

// =====================================
// GET LECTURER ASSIGNED CLASSES
// =====================================
router.get("/my-classes", lecturerController.getMyClasses);

// =====================================
// GET LECTURER TODAY'S TIMETABLE
// =====================================
router.get("/my-timetable", lecturerController.getMyTodayTimetable);

// =====================================
// SHARED PASSWORD SETUP
// Supports Department Admins and Lecturers
// =====================================
router.post("/set-password", authController.setPassword);

// =====================================
// GET LECTURER BY ID
// =====================================
router.get("/:id", lecturerController.getLecturerById);

// =====================================
// CREATE LECTURER
// =====================================
router.post("/", lecturerController.createLecturer);

// =====================================
// UPDATE LECTURER
// =====================================
router.put("/:id", lecturerController.updateLecturer);

// =====================================
// DELETE LECTURER
// =====================================
router.delete("/:id", lecturerController.deleteLecturer);

module.exports = router;
