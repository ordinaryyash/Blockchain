// frontend/src/components/TransferForm.jsx
import React, { useState } from "react";

export default function TransferForm({ onSubmit }) {
  const [landId,   setLandId]   = useState("");
  const [newOwner, setNewOwner] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!landId || !newOwner) return;
    await onSubmit(landId, newOwner);
  };

  return (
    <div className="card">
      <div className="card-header">
        <h2 className="card-title">🔁 Transfer Ownership</h2>
        <p className="card-desc">
          Transfer a government-approved land parcel to a new owner. Only the
          current owner can initiate this.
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
        </div>

        <div className="field">
          <label>New Owner Address</label>
          <input
            type="text"
            placeholder="0x..."
            value={newOwner}
            onChange={(e) => setNewOwner(e.target.value)}
            pattern="^0x[a-fA-F0-9]{40}$"
            title="Enter a valid Ethereum address"
            required
          />
          <span className="hint">Ethereum wallet address of the new owner</span>
        </div>

        <button type="submit" className="btn-primary">
          Transfer Land 🔁
        </button>
      </form>

      <div className="warning-box">
        <strong>⚠️ Warning:</strong> Land transfers are permanent and recorded on the
        blockchain. Double-check the recipient address before confirming. There is no undo.
      </div>
    </div>
  );
}
