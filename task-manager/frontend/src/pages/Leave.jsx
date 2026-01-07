import Navbar from "../components/Navbar";
import api from "../services/api";
import { useState, useEffect, useContext } from "react";
import { Calendar, FileText, Send, Check, X } from "lucide-react";
import { AuthContext } from "../context/AuthContext";

const Leave = () => {
  const { user } = useContext(AuthContext);
  const [fromDate, setFrom] = useState("");
  const [toDate, setTo] = useState("");
  const [reason, setReason] = useState("");
  const [loading, setLoading] = useState(false);
  const [leaveRequests, setLeaveRequests] = useState([]);

  useEffect(() => {
    if (user?.role === "manager") {
      fetchPendingLeaves();
    }
  }, [user]);

  const fetchPendingLeaves = async () => {
    try {
      const res = await api.get("/leave/pending");
      setLeaveRequests(res.data);
    } catch (error) {
      console.error("Error fetching leave requests:", error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!fromDate || !toDate || !reason.trim()) {
      alert("Please fill in all fields");
      return;
    }

    setLoading(true);
    try {
      await api.post("/leave/apply", { fromDate, toDate, reason });
      alert("Leave request submitted successfully!");
      setFrom("");
      setTo("");
      setReason("");
    } catch (error) {
      console.error("Error applying for leave:", error);
      alert(error.response?.data?.message || "Failed to submit leave request");
    } finally {
      setLoading(false);
    }
  };

  const handleLeaveAction = async (leaveId, status) => {
    try {
      await api.put(`/leave/${leaveId}`, { status });
      alert(`Leave request ${status} successfully!`);
      fetchPendingLeaves();
    } catch (error) {
      console.error("Error updating leave:", error);
      alert("Failed to update leave request");
    }
  };

  // Manager View - Leave Approval Interface
  if (user?.role === "manager") {
    return (
      <>
        <Navbar />
        <div className="page-container">
          <div className="page-header">
            <h2>Leave Requests Management</h2>
            <p style={{ color: "var(--color-text-secondary)" }}>
              Review and approve employee leave requests
            </p>
          </div>

          {leaveRequests.length === 0 ? (
            <div className="card" style={{ padding: "var(--spacing-2xl)", textAlign: "center" }}>
              <FileText size={48} style={{ color: "var(--color-text-light)", margin: "0 auto var(--spacing-md)" }} />
              <h3 style={{ color: "var(--color-text-secondary)" }}>No pending leave requests</h3>
              <p style={{ color: "var(--color-text-light)" }}>All leave requests have been processed</p>
            </div>
          ) : (
            <div className="leave-requests-list">
              {leaveRequests.map((leave) => (
                <div key={leave._id} className="card" style={{ padding: "var(--spacing-lg)", marginBottom: "var(--spacing-md)" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "start", gap: "var(--spacing-lg)" }}>
                    <div style={{ flex: 1 }}>
                      <h3 style={{ marginBottom: "var(--spacing-sm)" }}>
                        {leave.employee?.name || "Unknown Employee"}
                      </h3>
                      <p style={{ color: "var(--color-text-secondary)", fontSize: "0.875rem", marginBottom: "var(--spacing-md)" }}>
                        {leave.employee?.email}
                      </p>
                      <div style={{ marginBottom: "var(--spacing-sm)" }}>
                        <Calendar size={16} style={{ display: "inline", marginRight: "0.5rem", verticalAlign: "middle" }} />
                        <strong>From:</strong> {new Date(leave.fromDate).toLocaleDateString()}
                        {" - "}
                        <strong>To:</strong> {new Date(leave.toDate).toLocaleDateString()}
                      </div>
                      <div>
                        <FileText size={16} style={{ display: "inline", marginRight: "0.5rem", verticalAlign: "middle" }} />
                        <strong>Reason:</strong> {leave.reason}
                      </div>
                      <p style={{ color: "var(--color-text-light)", fontSize: "0.75rem", marginTop: "var(--spacing-sm)" }}>
                        Submitted: {new Date(leave.createdAt).toLocaleString()}
                      </p>
                    </div>
                    <div style={{ display: "flex", gap: "var(--spacing-sm)", flexShrink: 0 }}>
                      <button
                        className="primary-btn"
                        onClick={() => handleLeaveAction(leave._id, "approved")}
                        style={{ background: "var(--color-success)", display: "flex", alignItems: "center", gap: "0.5rem" }}
                      >
                        <Check size={18} />
                        Approve
                      </button>
                      <button
                        className="secondary-btn"
                        onClick={() => handleLeaveAction(leave._id, "rejected")}
                        style={{ background: "var(--color-error)", color: "white", display: "flex", alignItems: "center", gap: "0.5rem" }}
                      >
                        <X size={18} />
                        Reject
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </>
    );
  }

  // Employee View - Leave Application Form
  return (
    <>
      <Navbar />
      <div className="page-container">
        <div className="page-header">
          <h2>Apply for Leave</h2>
          <p style={{ color: "var(--color-text-secondary)" }}>
            Submit your leave request for approval
          </p>
        </div>

        <form className="leave-form" onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">
              <Calendar size={20} />
              Leave Period
            </label>
            <div className="date-inputs">
              <div>
                <input
                  className="input"
                  type="date"
                  value={fromDate}
                  onChange={(e) => setFrom(e.target.value)}
                  required
                  style={{ paddingLeft: "1rem" }}
                />
                <small style={{ color: "var(--color-text-secondary)", marginTop: "var(--spacing-xs)", display: "block" }}>
                  From Date
                </small>
              </div>
              <div>
                <input
                  className="input"
                  type="date"
                  value={toDate}
                  onChange={(e) => setTo(e.target.value)}
                  required
                  min={fromDate}
                  style={{ paddingLeft: "1rem" }}
                />
                <small style={{ color: "var(--color-text-secondary)", marginTop: "var(--spacing-xs)", display: "block" }}>
                  To Date
                </small>
              </div>
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">
              <FileText size={20} />
              Reason for Leave
            </label>
            <textarea
              className="textarea"
              placeholder="Please provide a reason for your leave request..."
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              required
            />
          </div>

          <button
            className="primary-btn"
            type="submit"
            disabled={loading}
          >
            <Send size={20} />
            {loading ? "Submitting..." : "Submit Leave Request"}
          </button>
        </form>
      </div>
    </>
  );
};

export default Leave;
