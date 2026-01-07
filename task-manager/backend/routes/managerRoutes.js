const express = require("express");
const protect = require("../middleware/authMiddleware");
const roleCheck = require("../middleware/roleMiddleware");
const {
  getSystemStats,
  generateAttendanceReport,
  generateTaskReport,
  generateEmployeeReport,
} = require("../controllers/managerController");

const router = express.Router();

// All routes are manager-only
router.get("/stats", protect, roleCheck("manager"), getSystemStats);
router.get("/reports/attendance", protect, roleCheck("manager"), generateAttendanceReport);
router.get("/reports/tasks", protect, roleCheck("manager"), generateTaskReport);
router.get("/reports/employees", protect, roleCheck("manager"), generateEmployeeReport);

module.exports = router;
