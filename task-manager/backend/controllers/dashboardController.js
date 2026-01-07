const Task = require("../models/Task");
const Attendance = require("../models/Attendance");
const Leave = require("../models/Leave");
const User = require("../models/User");

// Employee Dashboard - shows personal stats
exports.getEmployeeDashboard = async (req, res) => {
  try {
    const employeeId = req.user._id;

    // 1. Active tasks count (pending + in-progress)
    const activeTasks = await Task.countDocuments({
      assignedTo: employeeId,
      status: { $in: ["pending", "in-progress"] },
    });

    // 2. Days present this month
    const startOfMonth = new Date();
    startOfMonth.setDate(1);
    startOfMonth.setHours(0, 0, 0, 0);

    const daysPresent = await Attendance.countDocuments({
      employee: employeeId,
      status: "present",
      date: { $gte: startOfMonth },
    });

    // 3. Leave days taken (approved leaves only)
    const approvedLeaves = await Leave.find({
      employee: employeeId,
      status: "approved",
    });

    let leaveDaysTaken = 0;
    approvedLeaves.forEach((leave) => {
      const fromDate = new Date(leave.fromDate);
      const toDate = new Date(leave.toDate);
      const diffTime = Math.abs(toDate - fromDate);
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1; // +1 to include both start and end days
      leaveDaysTaken += diffDays;
    });

    res.json({
      activeTasks,
      daysPresent,
      leaveDaysTaken,
    });
  } catch (error) {
    console.error("Error fetching employee dashboard:", error);
    res.status(500).json({ message: "Failed to fetch dashboard data", error: error.message });
  }
};

// Manager Dashboard - shows all employees with their stats
exports.getManagerDashboard = async (req, res) => {
  try {
    // Get all employees
    const employees = await User.find({ role: "employee" }).select("name email");

    // Start of current month for attendance calculation
    const startOfMonth = new Date();
    startOfMonth.setDate(1);
    startOfMonth.setHours(0, 0, 0, 0);

    // For each employee, calculate their stats
    const employeeStats = await Promise.all(
      employees.map(async (employee) => {
        const empId = employee._id;

        // Days present this month
        const daysPresent = await Attendance.countDocuments({
          employee: empId,
          status: "present",
          date: { $gte: startOfMonth },
        });

        // Leave days taken (approved leaves)
        const approvedLeaves = await Leave.find({
          employee: empId,
          status: "approved",
        });

        let leaveDaysTaken = 0;
        approvedLeaves.forEach((leave) => {
          const fromDate = new Date(leave.fromDate);
          const toDate = new Date(leave.toDate);
          const diffTime = Math.abs(toDate - fromDate);
          const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
          leaveDaysTaken += diffDays;
        });

        // Active tasks
        const activeTasks = await Task.countDocuments({
          assignedTo: empId,
          status: { $in: ["pending", "in-progress"] },
        });

        return {
          employeeId: empId,
          employeeName: employee.name,
          employeeEmail: employee.email,
          daysPresent,
          leaveDaysTaken,
          activeTasks,
        };
      })
    );

    res.json({ employees: employeeStats });
  } catch (error) {
    console.error("Error fetching manager dashboard:", error);
    res.status(500).json({ message: "Failed to fetch dashboard data", error: error.message });
  }
};
