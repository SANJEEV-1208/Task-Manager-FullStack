const express = require("express");
const protect = require("../middleware/authMiddleware");
const roleCheck = require("../middleware/roleMiddleware");
const {
  createTask,
  getMyTasks,
  getAllTasks,
  getEmployeeTasks,
  getEmployees,
  updateTaskStatus,
  updateTask,
} = require("../controllers/taskController");

const router = express.Router();

// Employee routes
router.get("/my", protect, getMyTasks);
router.put("/:id/status", protect, updateTaskStatus);

// Manager routes
router.post("/", protect, roleCheck("manager"), createTask);
router.get("/", protect, roleCheck("manager"), getAllTasks);
router.get("/employees", protect, roleCheck("manager"), getEmployees);
router.get("/employee/:id", protect, roleCheck("manager"), getEmployeeTasks);
router.put("/:id", protect, roleCheck("manager"), updateTask);

module.exports = router;
