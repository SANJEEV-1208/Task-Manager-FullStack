const Leave = require("../models/Leave");

// Employee applies leave
exports.applyLeave = async (req, res) => {
  try {
    // Only employees can apply for leave
    if (req.user.role !== "employee") {
      return res.status(403).json({ message: "Only employees can apply for leave" });
    }

    const leave = await Leave.create({
      employee: req.user._id,
      fromDate: req.body.fromDate,
      toDate: req.body.toDate,
      reason: req.body.reason,
    });

    await leave.populate("employee", "name email");

    res.status(201).json(leave);
  } catch (error) {
    console.error("Error applying leave:", error);
    res.status(500).json({ message: "Failed to apply leave", error: error.message });
  }
};

// Employee views own leave requests
exports.getMyLeaves = async (req, res) => {
  try {
    const leaves = await Leave.find({ employee: req.user._id }).sort({ createdAt: -1 });
    res.json(leaves);
  } catch (error) {
    console.error("Error fetching my leaves:", error);
    res.status(500).json({ message: "Failed to fetch leaves", error: error.message });
  }
};

// Manager/Admin views all leave requests
exports.getAllLeaves = async (req, res) => {
  try {
    const { status } = req.query;
    const query = {};

    if (status) query.status = status;

    const leaves = await Leave.find(query)
      .populate("employee", "name email role")
      .sort({ createdAt: -1 });

    res.json(leaves);
  } catch (error) {
    console.error("Error fetching all leaves:", error);
    res.status(500).json({ message: "Failed to fetch leaves", error: error.message });
  }
};

// Manager/Admin views pending leave requests only
exports.getPendingLeaves = async (req, res) => {
  try {
    const leaves = await Leave.find({ status: "pending" })
      .populate("employee", "name email role")
      .sort({ createdAt: -1 });

    res.json(leaves);
  } catch (error) {
    console.error("Error fetching pending leaves:", error);
    res.status(500).json({ message: "Failed to fetch pending leaves", error: error.message });
  }
};

// Manager approves/rejects
exports.updateLeaveStatus = async (req, res) => {
  try {
    const leave = await Leave.findById(req.params.id);
    if (!leave) return res.status(404).json({ message: "Leave not found" });

    leave.status = req.body.status; // approved or rejected
    await leave.save();

    await leave.populate("employee", "name email");

    res.json(leave);
  } catch (error) {
    console.error("Error updating leave status:", error);
    res.status(500).json({ message: "Failed to update leave status", error: error.message });
  }
};
