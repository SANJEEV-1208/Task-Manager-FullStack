const express = require("express");
const protect = require("../middleware/authMiddleware");
const roleCheck = require("../middleware/roleMiddleware");
const {
  markAttendance,
  getMyAttendance,
} = require("../controllers/attendanceController");

const router = express.Router();

// Only employees can mark and view attendance
router.post("/mark", protect, roleCheck("employee"), markAttendance);
router.get("/my", protect, roleCheck("employee"), getMyAttendance);

module.exports = router;
