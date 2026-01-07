import { useState } from "react";
import { Upload, X, File } from "lucide-react";

const FileUpload = ({ files, setFiles, maxFiles = 5 }) => {
  const [dragging, setDragging] = useState(false);

  const handleDragOver = (e) => {
    e.preventDefault();
    setDragging(true);
  };

  const handleDragLeave = () => {
    setDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragging(false);
    const droppedFiles = Array.from(e.dataTransfer.files);
    addFiles(droppedFiles);
  };

  const handleFileChange = (e) => {
    const selectedFiles = Array.from(e.target.files);
    addFiles(selectedFiles);
  };

  const addFiles = (newFiles) => {
    const validFiles = newFiles.filter((file) => {
      const isValidType = /\.(jpg|jpeg|png|pdf|doc|docx)$/i.test(file.name);
      const isValidSize = file.size <= 5 * 1024 * 1024; // 5MB
      return isValidType && isValidSize;
    });

    if (files.length + validFiles.length > maxFiles) {
      alert(`You can only upload up to ${maxFiles} files`);
      return;
    }

    setFiles([...files, ...validFiles]);
  };

  const removeFile = (index) => {
    setFiles(files.filter((_, i) => i !== index));
  };

  const formatFileSize = (bytes) => {
    if (bytes < 1024) return bytes + " B";
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(2) + " KB";
    return (bytes / (1024 * 1024)).toFixed(2) + " MB";
  };

  return (
    <div>
      <div
        className={`file-upload-area ${dragging ? "dragging" : ""}`}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        style={{
          border: `2px dashed ${dragging ? "var(--color-primary)" : "var(--color-border)"}`,
          borderRadius: "var(--radius-lg)",
          padding: "var(--spacing-xl)",
          textAlign: "center",
          backgroundColor: dragging ? "rgba(79, 70, 229, 0.05)" : "var(--color-border-light)",
          transition: "all var(--transition-base)",
          cursor: "pointer",
        }}
        onClick={() => document.getElementById("file-input").click()}
      >
        <Upload
          size={48}
          style={{
            color: dragging ? "var(--color-primary)" : "var(--color-text-light)",
            margin: "0 auto var(--spacing-md)",
          }}
        />
        <p style={{ color: "var(--color-text-primary)", marginBottom: "var(--spacing-sm)" }}>
          <strong>Click to upload</strong> or drag and drop
        </p>
        <p style={{ color: "var(--color-text-secondary)", fontSize: "0.875rem" }}>
          PDF, DOC, DOCX, JPG, PNG (max 5MB, up to {maxFiles} files)
        </p>
        <input
          id="file-input"
          type="file"
          multiple
          accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
          onChange={handleFileChange}
          style={{ display: "none" }}
        />
      </div>

      {files.length > 0 && (
        <div style={{ marginTop: "var(--spacing-md)" }}>
          <h4 style={{ marginBottom: "var(--spacing-sm)", color: "var(--color-text-primary)" }}>
            Selected Files ({files.length}/{maxFiles})
          </h4>
          <div style={{ display: "flex", flexDirection: "column", gap: "var(--spacing-sm)" }}>
            {files.map((file, index) => (
              <div
                key={index}
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  padding: "var(--spacing-md)",
                  backgroundColor: "var(--color-surface)",
                  borderRadius: "var(--radius-md)",
                  border: "1px solid var(--color-border)",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: "var(--spacing-md)" }}>
                  <File size={20} style={{ color: "var(--color-primary)" }} />
                  <div>
                    <p style={{ fontWeight: 500, color: "var(--color-text-primary)" }}>
                      {file.name}
                    </p>
                    <p style={{ fontSize: "0.875rem", color: "var(--color-text-secondary)" }}>
                      {formatFileSize(file.size)}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => removeFile(index)}
                  style={{
                    background: "none",
                    border: "none",
                    cursor: "pointer",
                    color: "var(--color-danger)",
                    padding: "var(--spacing-sm)",
                  }}
                >
                  <X size={20} />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default FileUpload;
