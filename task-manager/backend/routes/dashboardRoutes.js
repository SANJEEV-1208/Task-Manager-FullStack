const express = require("express");
const protect = require("../middleware/authMiddleware");
const roleCheck = require("../middleware/roleMiddleware");
const {
  getEmployeeDashboard,
  getManagerDashboard,
} = require("../controllers/dashboardController");

const router = express.Router();

// Employee dashboard - only for employees
router.get("/employee", protect, roleCheck("employee"), getEmployeeDashboard);

// Manager dashboard - only for managers
router.get("/manager", protect, roleCheck("manager"), getManagerDashboard);

module.exports = router;
