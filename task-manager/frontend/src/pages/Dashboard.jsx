import { useContext, useEffect, useState } from "react";
import { AuthContext } from "../context/AuthContext";
import { Link } from "react-router-dom";
import Navbar from "../components/Navbar";
import { CheckSquare, Calendar, FileText, ArrowRight, Users } from "lucide-react";
import api from "../services/api";

const Dashboard = () => {
  const { user } = useContext(AuthContext);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, [user]);

  const fetchDashboardData = async () => {
    try {
      const endpoint = user?.role === "manager"
        ? "/dashboard/manager"
        : "/dashboard/employee";
      const res = await api.get(endpoint);
      setStats(res.data);
    } catch (error) {
      console.error("Error fetching dashboard data:", error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <>
        <Navbar />
        <div className="dashboard-container">
          <p>Loading dashboard...</p>
        </div>
      </>
    );
  }

  // Employee Dashboard View
  if (user?.role === "employee") {
    return (
      <>
        <Navbar />
        <div className="dashboard-container">
          <div className="dashboard-header">
            <div>
              <h2>Welcome back, {user?.name}!</h2>
              <p style={{ color: "var(--color-text-secondary)", marginTop: "var(--spacing-sm)" }}>
                Here's your work summary
              </p>
            </div>
            <span className="user-badge">Employee</span>
          </div>

          <div className="stats-grid">
            <div className="stat-card">
              <div className="stat-card-header">
                <div className="stat-icon tasks">
                  <CheckSquare size={24} />
                </div>
                <h3>Active Tasks</h3>
              </div>
              <div className="stat-value">{stats?.activeTasks || 0}</div>
              <p className="stat-description">Tasks pending or in progress</p>
            </div>

            <div className="stat-card">
              <div className="stat-card-header">
                <div className="stat-icon attendance">
                  <Calendar size={24} />
                </div>
                <h3>Days Present</h3>
              </div>
              <div className="stat-value">{stats?.daysPresent || 0}</div>
              <p className="stat-description">Days present this month</p>
            </div>

            <div className="stat-card">
              <div className="stat-card-header">
                <div className="stat-icon leave">
                  <FileText size={24} />
                </div>
                <h3>Leave Days</h3>
              </div>
              <div className="stat-value">{stats?.leaveDaysTaken || 0}</div>
              <p className="stat-description">Total approved leave days</p>
            </div>
          </div>

          <div>
            <h3 style={{ marginBottom: "var(--spacing-lg)", color: "var(--color-text-primary)" }}>
              Quick Actions
            </h3>
            <div className="dashboard-nav">
              <Link to="/tasks" className="nav-btn">
                <CheckSquare size={24} />
                View My Tasks
                <ArrowRight size={20} style={{ marginLeft: "auto" }} />
              </Link>
              <Link to="/attendance" className="nav-btn">
                <Calendar size={24} />
                Mark Attendance
                <ArrowRight size={20} style={{ marginLeft: "auto" }} />
              </Link>
              <Link to="/leave" className="nav-btn">
                <FileText size={24} />
                Apply for Leave
                <ArrowRight size={20} style={{ marginLeft: "auto" }} />
              </Link>
            </div>
          </div>
        </div>
      </>
    );
  }

  // Manager Dashboard View
  return (
    <>
      <Navbar />
      <div className="dashboard-container">
        <div className="dashboard-header">
          <div>
            <h2>Manager Dashboard</h2>
            <p style={{ color: "var(--color-text-secondary)", marginTop: "var(--spacing-sm)" }}>
              Overview of all employee statistics
            </p>
          </div>
          <span className="user-badge">Manager</span>
        </div>

        <div>
          <h3 style={{ marginBottom: "var(--spacing-lg)", color: "var(--color-text-primary)" }}>
            Employee Overview
          </h3>

          {stats?.employees && stats.employees.length > 0 ? (
            <div className="card" style={{ overflowX: "auto" }}>
              <table style={{ width: "100%", borderCollapse: "collapse" }}>
                <thead>
                  <tr style={{ borderBottom: "2px solid var(--color-border)", textAlign: "left" }}>
                    <th style={{ padding: "var(--spacing-md)" }}>Employee</th>
                    <th style={{ padding: "var(--spacing-md)" }}>Email</th>
                    <th style={{ padding: "var(--spacing-md)" }}>Days Present</th>
                    <th style={{ padding: "var(--spacing-md)" }}>Leave Days</th>
                    <th style={{ padding: "var(--spacing-md)" }}>Active Tasks</th>
                  </tr>
                </thead>
                <tbody>
                  {stats.employees.map((emp) => (
                    <tr key={emp.employeeId} style={{ borderBottom: "1px solid var(--color-border)" }}>
                      <td style={{ padding: "var(--spacing-md)" }}>{emp.employeeName}</td>
                      <td style={{ padding: "var(--spacing-md)", color: "var(--color-text-secondary)" }}>
                        {emp.employeeEmail}
                      </td>
                      <td style={{ padding: "var(--spacing-md)" }}>
                        <span style={{ color: "var(--color-success)", fontWeight: "500" }}>
                          {emp.daysPresent}
                        </span>
                      </td>
                      <td style={{ padding: "var(--spacing-md)" }}>
                        <span style={{ color: "var(--color-warning)", fontWeight: "500" }}>
                          {emp.leaveDaysTaken}
                        </span>
                      </td>
                      <td style={{ padding: "var(--spacing-md)" }}>
                        <span style={{ color: "var(--color-info)", fontWeight: "500" }}>
                          {emp.activeTasks}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="card" style={{ padding: "var(--spacing-2xl)", textAlign: "center" }}>
              <Users size={48} style={{ color: "var(--color-text-light)", margin: "0 auto var(--spacing-md)" }} />
              <h3 style={{ color: "var(--color-text-secondary)" }}>No employees yet</h3>
              <p style={{ color: "var(--color-text-light)" }}>Employee statistics will appear here</p>
            </div>
          )}
        </div>

        <div style={{ marginTop: "var(--spacing-2xl)" }}>
          <h3 style={{ marginBottom: "var(--spacing-lg)", color: "var(--color-text-primary)" }}>
            Quick Actions
          </h3>
          <div className="dashboard-nav">
            <Link to="/tasks" className="nav-btn">
              <CheckSquare size={24} />
              Manage Tasks
              <ArrowRight size={20} style={{ marginLeft: "auto" }} />
            </Link>
            <Link to="/leave" className="nav-btn">
              <FileText size={24} />
              Review Leave Requests
              <ArrowRight size={20} style={{ marginLeft: "auto" }} />
            </Link>
          </div>
        </div>
      </div>
    </>
  );
};

export default Dashboard;
