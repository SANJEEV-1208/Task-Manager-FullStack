const Task = require("../models/Task");
const User = require("../models/User");

// Manager assigns task
exports.createTask = async (req, res) => {
  try {
    const task = await Task.create({
      title: req.body.title,
      description: req.body.description,
      assignedTo: req.body.assignedTo,
      assignedBy: req.user._id,
      deadline: req.body.deadline,
    });

    await task.populate("assignedTo", "name email");
    await task.populate("assignedBy", "name");

    res.status(201).json(task);
  } catch (error) {
    console.error("Error creating task:", error);
    res.status(500).json({ message: "Failed to create task", error: error.message });
  }
};

// Employee views own tasks
exports.getMyTasks = async (req, res) => {
  try {
    const tasks = await Task.find({ assignedTo: req.user._id })
      .populate("assignedBy", "name");

    res.json(tasks);
  } catch (error) {
    console.error("Error fetching my tasks:", error);
    res.status(500).json({ message: "Failed to fetch tasks", error: error.message });
  }
};

// Manager/Admin views all tasks
exports.getAllTasks = async (req, res) => {
  try {
    const tasks = await Task.find()
      .populate("assignedTo", "name email role")
      .populate("assignedBy", "name")
      .sort({ createdAt: -1 });

    res.json(tasks);
  } catch (error) {
    console.error("Error fetching all tasks:", error);
    res.status(500).json({ message: "Failed to fetch tasks", error: error.message });
  }
};

// Manager views tasks for specific employee
exports.getEmployeeTasks = async (req, res) => {
  try {
    const { id } = req.params;
    const tasks = await Task.find({ assignedTo: id })
      .populate("assignedBy", "name")
      .sort({ createdAt: -1 });

    res.json(tasks);
  } catch (error) {
    console.error("Error fetching employee tasks:", error);
    res.status(500).json({ message: "Failed to fetch tasks", error: error.message });
  }
};

// Get all employees (for task assignment dropdown)
exports.getEmployees = async (req, res) => {
  try {
    const employees = await User.find({ role: "employee" }).select("name email");
    res.json(employees);
  } catch (error) {
    console.error("Error fetching employees:", error);
    res.status(500).json({ message: "Failed to fetch employees", error: error.message });
  }
};

// Employee updates task status
exports.updateTaskStatus = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ message: "Task not found" });

    task.status = req.body.status;
    await task.save();

    res.json(task);
  } catch (error) {
    console.error("Error updating task status:", error);
    res.status(500).json({ message: "Failed to update task status", error: error.message });
  }
};

// Manager updates task details
exports.updateTask = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ message: "Task not found" });

    task.title = req.body.title || task.title;
    task.description = req.body.description || task.description;
    task.assignedTo = req.body.assignedTo || task.assignedTo;
    task.deadline = req.body.deadline || task.deadline;
    task.status = req.body.status || task.status;

    await task.save();
    await task.populate("assignedTo", "name email");
    await task.populate("assignedBy", "name");

    res.json(task);
  } catch (error) {
    console.error("Error updating task:", error);
    res.status(500).json({ message: "Failed to update task", error: error.message });
  }
};
