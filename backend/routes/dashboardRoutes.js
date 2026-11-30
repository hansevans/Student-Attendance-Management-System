
const express = require("express");
const router = express.Router();

const verifyToken = require("../middleware/authMiddleware");
const requireRole = require("../middleware/roleMiddleware");

const {
  getAdminDashboard,
  getSuperAdminDashboard,
} = require("../controllers/dashboardController");

// Department Admin Dashboard
router.get(
  "/admin-summary",
  verifyToken,
  requireRole("admin"),
  getAdminDashboard
);

// Super Admin Dashboard
router.get(
  "/superadmin-summary",
  verifyToken,
  requireRole("super_admin"),
  getSuperAdminDashboard
);

module.exports = router;
