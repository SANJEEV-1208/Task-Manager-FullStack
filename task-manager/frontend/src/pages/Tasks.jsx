import { useState, useEffect, useContext } from "react";
import api from "../services/api";
import Navbar from "../components/Navbar";
import { Plus, CheckCircle, Clock, AlertCircle } from "lucide-react";
import { AuthContext } from "../context/AuthContext";

const Tasks = () => {
  const { user } = useContext(AuthContext);
  const [tasks, setTasks] = useState([]);
  const [newTask, setNewTask] = useState({
    title: "",
    description: "",
    assignedTo: "",
    deadline: "",
  });
  const [employees, setEmployees] = useState([]);
  const [showCreateForm, setShowCreateForm] = useState(false);

  const isManagerOrAdmin = user?.role === "manager";

  useEffect(() => {
    fetchTasks();
    if (isManagerOrAdmin) {
      fetchEmployees();
    }
  }, []);

  const fetchTasks = async () => {
    try {
      const endpoint = isManagerOrAdmin ? "/tasks" : "/tasks/my";
      const res = await api.get(endpoint);
      setTasks(res.data);
    } catch (error) {
      console.error("Error fetching tasks:", error);
      alert("Failed to fetch tasks: " + (error.response?.data?.message || error.message));
    }
  };

  const fetchEmployees = async () => {
    try {
      const res = await api.get("/tasks/employees");
      setEmployees(res.data);
    } catch (error) {
      console.error("Error fetching employees:", error);
    }
  };

  const addTask = async () => {
    if (!newTask.title.trim() || !newTask.assignedTo) {
      alert("Please fill in at least title and assignee");
      return;
    }
    try {
      await api.post("/tasks", newTask);
      setNewTask({ title: "", description: "", assignedTo: "", deadline: "" });
      setShowCreateForm(false);
      fetchTasks();
      alert("Task created successfully!");
    } catch (error) {
      console.error("Error adding task:", error);
      alert("Failed to create task: " + (error.response?.data?.message || error.message));
    }
  };

  const updateTaskStatus = async (taskId, newStatus) => {
    try {
      await api.put(`/tasks/${taskId}/status`, { status: newStatus });
      fetchTasks();
      alert("Task status updated successfully!");
    } catch (error) {
      console.error("Error updating task status:", error);
      alert("Failed to update task status: " + (error.response?.data?.message || error.message));
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case "completed":
        return <CheckCircle size={20} style={{ color: "var(--color-success)" }} />;
      case "in-progress":
        return <Clock size={20} style={{ color: "var(--color-info)" }} />;
      default:
        return <AlertCircle size={20} style={{ color: "var(--color-warning)" }} />;
    }
  };

  return (
    <>
      <Navbar />
      <div className="tasks-container">
        <div className="page-header">
          <h2>Task Management</h2>
          <p style={{ color: "var(--color-text-secondary)" }}>
            {isManagerOrAdmin ? "Manage and assign tasks to employees" : "View and track your assigned tasks"}
          </p>
        </div>

        {isManagerOrAdmin && (
          <div className="task-input-group">
            {!showCreateForm ? (
              <button className="primary-btn" onClick={() => setShowCreateForm(true)}>
                <Plus size={20} />
                Create New Task
              </button>
            ) : (
              <div className="card" style={{ padding: "var(--spacing-lg)", marginBottom: "var(--spacing-lg)" }}>
                <h3 style={{ marginBottom: "var(--spacing-md)" }}>Create New Task</h3>
                <input
                  className="input"
                  type="text"
                  value={newTask.title}
                  placeholder="Task title"
                  onChange={(e) => setNewTask({ ...newTask, title: e.target.value })}
                  style={{ paddingLeft: "1rem", marginBottom: "var(--spacing-md)" }}
                />
                <textarea
                  className="textarea"
                  value={newTask.description}
                  placeholder="Task description"
                  onChange={(e) => setNewTask({ ...newTask, description: e.target.value })}
                  style={{ marginBottom: "var(--spacing-md)" }}
                />
                <select
                  className="input"
                  value={newTask.assignedTo}
                  onChange={(e) => setNewTask({ ...newTask, assignedTo: e.target.value })}
                  style={{ paddingLeft: "1rem", marginBottom: "var(--spacing-md)" }}
                >
                  <option value="">Select Employee</option>
                  {employees.map((emp) => (
                    <option key={emp._id} value={emp._id}>
                      {emp.name} ({emp.email})
                    </option>
                  ))}
                </select>
                <input
                  className="input"
                  type="date"
                  value={newTask.deadline}
                  onChange={(e) => setNewTask({ ...newTask, deadline: e.target.value })}
                  style={{ paddingLeft: "1rem", marginBottom: "var(--spacing-md)" }}
                />
                <div style={{ display: "flex", gap: "var(--spacing-sm)" }}>
                  <button className="primary-btn" onClick={addTask}>
                    <Plus size={20} />
                    Create Task
                  </button>
                  <button
                    className="secondary-btn"
                    onClick={() => {
                      setShowCreateForm(false);
                      setNewTask({ title: "", description: "", assignedTo: "", deadline: "" });
                    }}
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        <div className="task-list">
          {tasks.length === 0 ? (
            <div className="card text-center" style={{ padding: "var(--spacing-2xl)" }}>
              <AlertCircle size={48} style={{ color: "var(--color-text-light)", margin: "0 auto var(--spacing-md)" }} />
              <h3 style={{ color: "var(--color-text-secondary)" }}>No tasks yet</h3>
              <p style={{ color: "var(--color-text-light)" }}>Create your first task to get started</p>
            </div>
          ) : (
            tasks.map((task) => (
              <div key={task._id} className="task-item">
                <div className="task-content">
                  <div className="task-title">
                    {getStatusIcon(task.status)}
                    {task.title}
                  </div>
                  <div className="task-meta">
                    {task.description && <span>{task.description}</span>}
                    {task.assignedTo && (
                      <div style={{ marginTop: "var(--spacing-xs)" }}>
                        <small style={{ color: "var(--color-text-secondary)" }}>
                          Assigned to: {task.assignedTo.name || task.assignedTo.email}
                        </small>
                      </div>
                    )}
                    {task.assignedBy && (
                      <div>
                        <small style={{ color: "var(--color-text-secondary)" }}>
                          Assigned by: {task.assignedBy.name}
                        </small>
                      </div>
                    )}
                    {task.deadline && (
                      <div>
                        <small style={{ color: "var(--color-text-secondary)" }}>
                          Deadline: {new Date(task.deadline).toLocaleDateString()}
                        </small>
                      </div>
                    )}
                  </div>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: "var(--spacing-sm)" }}>
                  {!isManagerOrAdmin && (
                    <select
                      className="input"
                      value={task.status}
                      onChange={(e) => updateTaskStatus(task._id, e.target.value)}
                      style={{ padding: "0.5rem", fontSize: "0.875rem", width: "150px" }}
                    >
                      <option value="pending">Pending</option>
                      <option value="in-progress">In Progress</option>
                      <option value="completed">Completed</option>
                    </select>
                  )}
                  {isManagerOrAdmin && (
                    <span className={`status-badge ${task.status}`}>
                      {task.status.replace("-", " ")}
                    </span>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </>
  );
};

export default Tasks;
