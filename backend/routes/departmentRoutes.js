const express = require("express");
const router = express.Router();

const verifyToken = require("../middleware/authMiddleware");
const requireRole = require("../middleware/roleMiddleware");

const {
  getDepartments,
  getDepartmentById,
  createDepartment
} = require("../controllers/departmentController");

// Retrieve departments
router.get("/", getDepartments);

// Retrieve one department
router.get("/:id", getDepartmentById);

// Create department — Super Admin only
router.post(
  "/",
  verifyToken,
  requireRole("super_admin"),
  createDepartment
);

module.exports = router;