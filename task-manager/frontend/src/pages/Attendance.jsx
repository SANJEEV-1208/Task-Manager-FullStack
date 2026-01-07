import Navbar from "../components/Navbar";
import api from "../services/api";
import { useEffect, useState, useContext } from "react";
import { Calendar, Check, X, CalendarCheck } from "lucide-react";
import { AuthContext } from "../context/AuthContext";
import { Navigate } from "react-router-dom";

const Attendance = () => {
  const { user } = useContext(AuthContext);
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(false);

  // Redirect managers away from attendance page
  if (user?.role === "manager") {
    return <Navigate to="/" />;
  }

  const fetchData = async () => {
    try {
      const res = await api.get("/attendance/my");
      setRecords(res.data);
    } catch (error) {
      console.error("Error fetching attendance:", error);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const markAttendance = async () => {
    setLoading(true);
    try {
      await api.post("/attendance/mark");
      await fetchData();
      alert("Attendance marked successfully!");
    } catch (error) {
      console.error("Error marking attendance:", error);
      alert("Failed to mark attendance");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Navbar />
      <div className="page-container">
        <div className="page-header">
          <h2>Attendance Tracking</h2>
          <p style={{ color: "var(--color-text-secondary)" }}>
            View and manage your attendance records
          </p>
        </div>

        <div className="page-actions">
          <button
            className="primary-btn"
            onClick={markAttendance}
            disabled={loading}
            style={{ width: "auto" }}
          >
            <CalendarCheck size={20} />
            {loading ? "Marking..." : "Mark Today's Attendance"}
          </button>
        </div>

        {records.length === 0 ? (
          <div className="card text-center" style={{ padding: "var(--spacing-2xl)" }}>
            <Calendar size={48} style={{ color: "var(--color-text-light)", margin: "0 auto var(--spacing-md)" }} />
            <h3 style={{ color: "var(--color-text-secondary)" }}>No attendance records</h3>
            <p style={{ color: "var(--color-text-light)" }}>Mark your first attendance to get started</p>
          </div>
        ) : (
          <ul className="attendance-list">
            {records.map((r) => (
              <li key={r._id} className="attendance-item">
                <div className="attendance-date">
                  <Calendar size={20} />
                  {new Date(r.date).toDateString()}
                </div>
                <span className={`attendance-status ${r.status}`}>
                  {r.status === "present" ? (
                    <>
                      <Check size={16} />
                      Present
                    </>
                  ) : (
                    <>
                      <X size={16} />
                      Absent
                    </>
                  )}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </>
  );
};

export default Attendance;
