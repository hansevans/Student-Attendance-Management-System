const express = require("express");

const router = express.Router();

const {
  getClassAssignments,
  assignLecturer,
  updateAssignment,
  deleteAssignment,
} = require("../controllers/assignmentController");


// Get assignments for a class
router.get(
  "/class/:classId",
  getClassAssignments
);


// Assign lecturer
router.post(
  "/",
  assignLecturer
);


// Change lecturer
router.put(
  "/:id",
  updateAssignment
);


// Remove assignment
router.delete(
  "/:id",
  deleteAssignment
);

module.exports = router;