const Attendance = require("../models/Attendance");

exports.markAttendance = async (req, res) => {
  try {
    // Only employees can mark attendance
    if (req.user.role !== "employee") {
      return res.status(403).json({ message: "Only employees can mark attendance" });
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const alreadyMarked = await Attendance.findOne({
      employee: req.user._id,
      date: today,
    });

    if (alreadyMarked)
      return res.status(400).json({ message: "Attendance already marked" });

    const attendance = await Attendance.create({
      employee: req.user._id,
      status: "present",
    });

    res.json(attendance);
  } catch (error) {
    console.error("Error marking attendance:", error);
    res.status(500).json({ message: "Failed to mark attendance", error: error.message });
  }
};

exports.getMyAttendance = async (req, res) => {
  try {
    const records = await Attendance.find({ employee: req.user._id }).sort({ date: -1 });
    res.json(records);
  } catch (error) {
    console.error("Error fetching attendance:", error);
    res.status(500).json({ message: "Failed to fetch attendance", error: error.message });
  }
};
