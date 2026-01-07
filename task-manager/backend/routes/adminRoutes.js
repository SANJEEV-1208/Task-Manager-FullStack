const express = require("express");
const protect = require("../middleware/authMiddleware");
const roleCheck = require("../middleware/roleMiddleware");
const {
  getSystemStats,
  generateAttendanceReport,
  generateTaskReport,
  generateEmployeeReport,
} = require("../controllers/adminController");

const router = express.Router();

// All routes are admin-only
router.get("/stats", protect, roleCheck("admin"), getSystemStats);
router.get("/reports/attendance", protect, roleCheck("admin"), generateAttendanceReport);
router.get("/reports/tasks", protect, roleCheck("admin"), generateTaskReport);
router.get("/reports/employees", protect, roleCheck("admin"), generateEmployeeReport);

module.exports = router;
