
const express = require("express");
const router = express.Router();

const verifyToken = require("../middleware/authMiddleware");
const requireRole = require("../middleware/roleMiddleware");

const {
    createDepartmentAdmin,
    getDepartmentAdmins,
    updateDepartmentAdmin,
    updateDepartmentAdminStatus,
    deleteDepartmentAdmin
} = require("../controllers/departmentAdminController");

// All routes require an authenticated Super Admin.
router.use(verifyToken, requireRole("super_admin"));

// Create administrator.
router.post("/", createDepartmentAdmin);

// List administrators.
router.get("/", getDepartmentAdmins);

// Edit administrator details.
router.put("/:id", updateDepartmentAdmin);

// Activate or deactivate administrator.
router.patch("/:id/status", updateDepartmentAdminStatus);

// Delete administrator.
router.delete("/:id", deleteDepartmentAdmin);

module.exports = router;
