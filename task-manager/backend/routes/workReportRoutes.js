const express = require("express");
const protect = require("../middleware/authMiddleware");
const roleCheck = require("../middleware/roleMiddleware");
const {
  submitReport,
  getMyReports,
  getEmployeeReports,
  getAllReports,
} = require("../controllers/workReportController");

const router = express.Router();

// Employee routes
router.post("/", protect, submitReport);
router.get("/my", protect, getMyReports);

// Manager/Admin routes
router.get("/employee/:id", protect, roleCheck("manager", "admin"), getEmployeeReports);
router.get("/", protect, roleCheck("manager", "admin"), getAllReports);

module.exports = router;
