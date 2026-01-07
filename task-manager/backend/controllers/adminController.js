const User = require("../models/User");
const Task = require("../models/Task");
const Attendance = require("../models/Attendance");
const Leave = require("../models/Leave");
const WorkReport = require("../models/WorkReport");

// Get system statistics
exports.getSystemStats = async (req, res) => {
  try {
    const totalUsers = await User.countDocuments();
    const totalEmployees = await User.countDocuments({ role: "employee" });
    const totalManagers = await User.countDocuments({ role: "manager" });
    const totalAdmins = await User.countDocuments({ role: "admin" });

    const totalTasks = await Task.countDocuments();
    const pendingTasks = await Task.countDocuments({ status: "pending" });
    const inProgressTasks = await Task.countDocuments({ status: "in-progress" });
    const completedTasks = await Task.countDocuments({ status: "completed" });

    const totalLeaves = await Leave.countDocuments();
    const pendingLeaves = await Leave.countDocuments({ status: "pending" });
    const approvedLeaves = await Leave.countDocuments({ status: "approved" });
    const rejectedLeaves = await Leave.countDocuments({ status: "rejected" });

    const totalAttendance = await Attendance.countDocuments();
    const presentCount = await Attendance.countDocuments({ status: "present" });
    const absentCount = await Attendance.countDocuments({ status: "absent" });

    const totalWorkReports = await WorkReport.countDocuments();

    res.json({
      users: {
        total: totalUsers,
        employees: totalEmployees,
        managers: totalManagers,
        admins: totalAdmins,
      },
      tasks: {
        total: totalTasks,
        pending: pendingTasks,
        inProgress: inProgressTasks,
        completed: completedTasks,
      },
      leaves: {
        total: totalLeaves,
        pending: pendingLeaves,
        approved: approvedLeaves,
        rejected: rejectedLeaves,
      },
      attendance: {
        total: totalAttendance,
        present: presentCount,
        absent: absentCount,
        attendanceRate: totalAttendance > 0 ? ((presentCount / totalAttendance) * 100).toFixed(2) : 0,
      },
      workReports: {
        total: totalWorkReports,
      },
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};

// Generate attendance report
exports.generateAttendanceReport = async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    const query = {};

    if (startDate || endDate) {
      query.date = {};
      if (startDate) query.date.$gte = new Date(startDate);
      if (endDate) query.date.$lte = new Date(endDate);
    }

    const attendanceRecords = await Attendance.find(query)
      .populate("employee", "name email role")
      .sort({ date: -1 });

    // Group by employee
    const employeeAttendance = {};
    attendanceRecords.forEach((record) => {
      const empId = record.employee._id.toString();
      if (!employeeAttendance[empId]) {
        employeeAttendance[empId] = {
          employee: record.employee,
          totalDays: 0,
          presentDays: 0,
          absentDays: 0,
          attendanceRate: 0,
        };
      }
      employeeAttendance[empId].totalDays++;
      if (record.status === "present") {
        employeeAttendance[empId].presentDays++;
      } else {
        employeeAttendance[empId].absentDays++;
      }
    });

    // Calculate attendance rate
    Object.keys(employeeAttendance).forEach((empId) => {
      const data = employeeAttendance[empId];
      data.attendanceRate = ((data.presentDays / data.totalDays) * 100).toFixed(2);
    });

    res.json({
      records: attendanceRecords,
      summary: Object.values(employeeAttendance),
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};

// Generate task report
exports.generateTaskReport = async (req, res) => {
  try {
    const { startDate, endDate, status } = req.query;
    const query = {};

    if (status) query.status = status;

    if (startDate || endDate) {
      query.createdAt = {};
      if (startDate) query.createdAt.$gte = new Date(startDate);
      if (endDate) query.createdAt.$lte = new Date(endDate);
    }

    const tasks = await Task.find(query)
      .populate("assignedTo", "name email role")
      .populate("assignedBy", "name")
      .sort({ createdAt: -1 });

    // Group by employee
    const employeeTasks = {};
    tasks.forEach((task) => {
      if (task.assignedTo) {
        const empId = task.assignedTo._id.toString();
        if (!employeeTasks[empId]) {
          employeeTasks[empId] = {
            employee: task.assignedTo,
            total: 0,
            pending: 0,
            inProgress: 0,
            completed: 0,
            completionRate: 0,
          };
        }
        employeeTasks[empId].total++;
        employeeTasks[empId][task.status === "in-progress" ? "inProgress" : task.status]++;
      }
    });

    // Calculate completion rate
    Object.keys(employeeTasks).forEach((empId) => {
      const data = employeeTasks[empId];
      data.completionRate = ((data.completed / data.total) * 100).toFixed(2);
    });

    res.json({
      tasks,
      summary: Object.values(employeeTasks),
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};

// Generate employee performance report
exports.generateEmployeeReport = async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    const employees = await User.find({ role: "employee" }).select("name email");

    const report = await Promise.all(
      employees.map(async (employee) => {
        const empId = employee._id;

        // Task stats
        const taskQuery = { assignedTo: empId };
        if (startDate || endDate) {
          taskQuery.createdAt = {};
          if (startDate) taskQuery.createdAt.$gte = new Date(startDate);
          if (endDate) taskQuery.createdAt.$lte = new Date(endDate);
        }

        const totalTasks = await Task.countDocuments(taskQuery);
        const completedTasks = await Task.countDocuments({ ...taskQuery, status: "completed" });

        // Attendance stats
        const attendanceQuery = { employee: empId };
        if (startDate || endDate) {
          attendanceQuery.date = {};
          if (startDate) attendanceQuery.date.$gte = new Date(startDate);
          if (endDate) attendanceQuery.date.$lte = new Date(endDate);
        }

        const totalAttendance = await Attendance.countDocuments(attendanceQuery);
        const presentDays = await Attendance.countDocuments({ ...attendanceQuery, status: "present" });

        // Work reports
        const workReportQuery = { employee: empId };
        if (startDate || endDate) {
          workReportQuery.date = {};
          if (startDate) workReportQuery.date.$gte = new Date(startDate);
          if (endDate) workReportQuery.date.$lte = new Date(endDate);
        }

        const totalWorkReports = await WorkReport.countDocuments(workReportQuery);
        const totalHoursWorked = await WorkReport.aggregate([
          { $match: workReportQuery },
          { $group: { _id: null, total: { $sum: "$hoursWorked" } } },
        ]);

        return {
          employee,
          tasks: {
            total: totalTasks,
            completed: completedTasks,
            completionRate: totalTasks > 0 ? ((completedTasks / totalTasks) * 100).toFixed(2) : 0,
          },
          attendance: {
            totalDays: totalAttendance,
            presentDays,
            attendanceRate: totalAttendance > 0 ? ((presentDays / totalAttendance) * 100).toFixed(2) : 0,
          },
          workReports: {
            total: totalWorkReports,
            totalHoursWorked: totalHoursWorked[0]?.total || 0,
          },
        };
      })
    );

    res.json(report);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};
