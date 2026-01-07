const express = require("express");
const protect = require("../middleware/authMiddleware");
const roleCheck = require("../middleware/roleMiddleware");
const {
  applyLeave,
  getMyLeaves,
  getAllLeaves,
  getPendingLeaves,
  updateLeaveStatus,
} = require("../controllers/leaveController");

const router = express.Router();

// Employee routes - only employees can apply for leave
router.post("/apply", protect, roleCheck("employee"), applyLeave);
router.get("/my", protect, getMyLeaves);

// Manager routes - only managers can approve/view all leaves
router.get("/pending", protect, roleCheck("manager"), getPendingLeaves);
router.get("/", protect, roleCheck("manager"), getAllLeaves);
router.put("/:id", protect, roleCheck("manager"), updateLeaveStatus);

module.exports = router;
