// frontend/src/components/RegisterForm.jsx
import React, { useState } from "react";

export default function RegisterForm({ onSubmit }) {
  const [landId,   setLandId]   = useState("");
  const [location, setLocation] = useState("");
  const [area,     setArea]     = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!landId || !location || !area) return;
    await onSubmit(landId, location, area);
  };

  return (
    <div className="card">
      <div className="card-header">
        <h2 className="card-title">📝 Register New Land</h2>
        <p className="card-desc">
          Record a new land parcel on the blockchain. After registration, the government
          authority must approve it before ownership transfer is allowed.
        </p>
      </div>

      <form className="form" onSubmit={handleSubmit}>
        <div className="field">
          <label>Land ID</label>
          <input
            type="number"
            placeholder="e.g. 101"
            value={landId}
            onChange={(e) => setLandId(e.target.value)}
            min="1"
            required
          />
          <span className="hint">A unique numeric identifier for this parcel</span>
        </div>

        <div className="field">
          <label>Location / Address</label>
          <input
            type="text"
            placeholder="e.g. Plot 7, Sector 21, New Delhi"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            required
          />
        </div>

        <div className="field">
          <label>Area (sq. meters)</label>
          <input
            type="number"
            placeholder="e.g. 500"
            value={area}
            onChange={(e) => setArea(e.target.value)}
            min="1"
            required
          />
        </div>

        <button type="submit" className="btn-primary">
          Register Land 🚀
        </button>
      </form>

      <div className="info-box">
        <strong>ℹ️ How it works:</strong>
        <ol>
          <li>Fill in the details and click "Register Land"</li>
          <li>Confirm the transaction in MetaMask</li>
          <li>Wait for the government authority to approve your land</li>
          <li>Once approved, you can transfer ownership to others</li>
        </ol>
      </div>
    </div>
  );
}
