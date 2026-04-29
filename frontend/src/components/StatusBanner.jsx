// frontend/src/components/StatusBanner.jsx
import React from "react";

export default function StatusBanner({ message, type, onClose }) {
  const icons = { loading: "⏳", success: "✅", error: "❌" };

  return (
    <div className={`status-banner ${type}`}>
      <span className="status-icon">{icons[type] || "ℹ️"}</span>
      <span className="status-msg">{message}</span>
      <button className="status-close" onClick={onClose}>×</button>
    </div>
  );
}
