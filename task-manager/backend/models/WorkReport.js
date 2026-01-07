const mongoose = require("mongoose");

const workReportSchema = new mongoose.Schema(
  {
    employee: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    task: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Task",
    },
    date: {
      type: Date,
      required: true,
      default: () => new Date().setHours(0, 0, 0, 0),
    },
    hoursWorked: {
      type: Number,
      required: true,
      min: 0,
      max: 24,
    },
    description: {
      type: String,
      required: true,
    },
    attachments: [
      {
        type: String, // Cloudinary URLs
      },
    ],
  },
  { timestamps: true }
);

module.exports = mongoose.model("WorkReport", workReportSchema);
