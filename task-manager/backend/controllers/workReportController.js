const WorkReport = require("../models/WorkReport");
const cloudinary = require("../config/cloudinary");
const multer = require("multer");

// Multer config for memory storage
const storage = multer.memoryStorage();
const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
  fileFilter: (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|pdf|doc|docx/;
    const extname = allowedTypes.test(file.originalname.toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);

    if (extname && mimetype) {
      cb(null, true);
    } else {
      cb(new Error("Only images and documents are allowed"));
    }
  },
}).array("attachments", 5); // Max 5 files

// Submit work report
exports.submitReport = async (req, res) => {
  upload(req, res, async (err) => {
    if (err) {
      return res.status(400).json({ message: err.message });
    }

    try {
      const { task, hoursWorked, description, date } = req.body;

      // Upload files to Cloudinary
      const attachmentUrls = [];
      if (req.files && req.files.length > 0) {
        for (const file of req.files) {
          // Upload to cloudinary using buffer
          const result = await new Promise((resolve, reject) => {
            const uploadStream = cloudinary.uploader.upload_stream(
              {
                folder: "work-reports",
                resource_type: "auto",
              },
              (error, result) => {
                if (error) reject(error);
                else resolve(result);
              }
            );
            uploadStream.end(file.buffer);
          });
          attachmentUrls.push(result.secure_url);
        }
      }

      const workReport = await WorkReport.create({
        employee: req.user._id,
        task: task || undefined,
        date: date || new Date(),
        hoursWorked,
        description,
        attachments: attachmentUrls,
      });

      res.status(201).json(workReport);
    } catch (error) {
      console.error(error);
      res.status(500).json({ message: "Server error", error: error.message });
    }
  });
};

// Get own reports (Employee)
exports.getMyReports = async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    const query = { employee: req.user._id };

    if (startDate || endDate) {
      query.date = {};
      if (startDate) query.date.$gte = new Date(startDate);
      if (endDate) query.date.$lte = new Date(endDate);
    }

    const reports = await WorkReport.find(query)
      .populate("task", "title status")
      .sort({ date: -1 });

    res.json(reports);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};

// Get reports for specific employee (Manager/Admin)
exports.getEmployeeReports = async (req, res) => {
  try {
    const { id } = req.params;
    const { startDate, endDate } = req.query;
    const query = { employee: id };

    if (startDate || endDate) {
      query.date = {};
      if (startDate) query.date.$gte = new Date(startDate);
      if (endDate) query.date.$lte = new Date(endDate);
    }

    const reports = await WorkReport.find(query)
      .populate("employee", "name email")
      .populate("task", "title status")
      .sort({ date: -1 });

    res.json(reports);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};

// Get all reports with filters (Manager/Admin)
exports.getAllReports = async (req, res) => {
  try {
    const { startDate, endDate, employeeId } = req.query;
    const query = {};

    if (employeeId) query.employee = employeeId;

    if (startDate || endDate) {
      query.date = {};
      if (startDate) query.date.$gte = new Date(startDate);
      if (endDate) query.date.$lte = new Date(endDate);
    }

    const reports = await WorkReport.find(query)
      .populate("employee", "name email role")
      .populate("task", "title status")
      .sort({ date: -1 });

    res.json(reports);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};
