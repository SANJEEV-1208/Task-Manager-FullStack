import { useState, useEffect } from "react";
import Navbar from "../components/Navbar";
import FileUpload from "../components/FileUpload";
import api from "../services/api";
import { Clock, FileText, Calendar, ExternalLink } from "lucide-react";

const WorkReports = () => {
  const [reports, setReports] = useState([]);
  const [files, setFiles] = useState([]);
  const [formData, setFormData] = useState({
    hoursWorked: "",
    description: "",
    date: new Date().toISOString().split("T")[0],
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchReports();
  }, []);

  const fetchReports = async () => {
    try {
      const res = await api.get("/work-reports/my");
      setReports(res.data);
    } catch (error) {
      console.error("Error fetching reports:", error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.hoursWorked || !formData.description) {
      alert("Please fill in all fields");
      return;
    }

    setLoading(true);
    try {
      const submitData = new FormData();
      submitData.append("hoursWorked", formData.hoursWorked);
      submitData.append("description", formData.description);
      submitData.append("date", formData.date);

      files.forEach((file) => {
        submitData.append("attachments", file);
      });

      await api.post("/work-reports", submitData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      alert("Work report submitted successfully!");
      setFormData({ hoursWorked: "", description: "", date: new Date().toISOString().split("T")[0] });
      setFiles([]);
      fetchReports();
    } catch (error) {
      console.error("Error submitting report:", error);
      alert("Failed to submit work report");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Navbar />
      <div className="page-container">
        <div className="page-header">
          <h2>Work Reports</h2>
          <p style={{ color: "var(--color-text-secondary)" }}>
            Submit daily work reports and track your productivity
          </p>
        </div>

        <form className="leave-form" onSubmit={handleSubmit} style={{ marginBottom: "var(--spacing-2xl)" }}>
          <h3 style={{ marginBottom: "var(--spacing-lg)" }}>Submit New Report</h3>

          <div className="form-group">
            <label className="form-label">
              <Calendar size={20} />
              Date
            </label>
            <input
              className="input"
              type="date"
              value={formData.date}
              onChange={(e) => setFormData({ ...formData, date: e.target.value })}
              required
              style={{ paddingLeft: "1rem" }}
            />
          </div>

          <div className="form-group">
            <label className="form-label">
              <Clock size={20} />
              Hours Worked
            </label>
            <input
              className="input"
              type="number"
              min="0"
              max="24"
              step="0.5"
              placeholder="e.g., 8"
              value={formData.hoursWorked}
              onChange={(e) => setFormData({ ...formData, hoursWorked: e.target.value })}
              required
              style={{ paddingLeft: "1rem" }}
            />
          </div>

          <div className="form-group">
            <label className="form-label">
              <FileText size={20} />
              Work Description
            </label>
            <textarea
              className="textarea"
              placeholder="Describe what you worked on today..."
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Attachments (Optional)</label>
            <FileUpload files={files} setFiles={setFiles} />
          </div>

          <button className="primary-btn" type="submit" disabled={loading}>
            <FileText size={20} />
            {loading ? "Submitting..." : "Submit Work Report"}
          </button>
        </form>

        <div>
          <h3 style={{ marginBottom: "var(--spacing-lg)" }}>Previous Reports</h3>
          {reports.length === 0 ? (
            <div className="card text-center" style={{ padding: "var(--spacing-2xl)" }}>
              <FileText size={48} style={{ color: "var(--color-text-light)", margin: "0 auto var(--spacing-md)" }} />
              <h4 style={{ color: "var(--color-text-secondary)" }}>No reports yet</h4>
              <p style={{ color: "var(--color-text-light)" }}>Submit your first work report to get started</p>
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: "var(--spacing-md)" }}>
              {reports.map((report) => (
                <div key={report._id} className="card">
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "start", marginBottom: "var(--spacing-md)" }}>
                    <div>
                      <h4 style={{ marginBottom: "var(--spacing-xs)" }}>
                        {new Date(report.date).toLocaleDateString()}
                      </h4>
                      <p style={{ color: "var(--color-text-secondary)", fontSize: "0.875rem" }}>
                        <Clock size={14} style={{ display: "inline", marginRight: "4px" }} />
                        {report.hoursWorked} hours worked
                      </p>
                    </div>
                  </div>
                  <p style={{ marginBottom: "var(--spacing-md)", color: "var(--color-text-primary)" }}>
                    {report.description}
                  </p>
                  {report.attachments && report.attachments.length > 0 && (
                    <div>
                      <p style={{ fontWeight: 600, marginBottom: "var(--spacing-sm)", fontSize: "0.875rem" }}>
                        Attachments:
                      </p>
                      <div style={{ display: "flex", gap: "var(--spacing-sm)", flexWrap: "wrap" }}>
                        {report.attachments.map((url, index) => (
                          <a
                            key={index}
                            href={url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="secondary-btn"
                            style={{ width: "auto", fontSize: "0.875rem" }}
                          >
                            <ExternalLink size={14} />
                            File {index + 1}
                          </a>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </>
  );
};

export default WorkReports;
