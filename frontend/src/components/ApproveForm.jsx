// frontend/src/components/ApproveForm.jsx
import React, { useState, useEffect } from "react";

export default function ApproveForm({ onSubmit, getAllLandIds, getLand }) {
  const [landId,      setLandId]      = useState("");
  const [pendingLands, setPendingLands] = useState([]);
  const [loading,      setLoading]     = useState(false);

  // Auto-load pending (unapproved) lands on mount
  useEffect(() => {
    loadPendingLands();
  }, []);

  const loadPendingLands = async () => {
    setLoading(true);
    const ids = await getAllLandIds();
    const details = await Promise.all(ids.map((id) => getLand(id)));
    const pending = details.filter((d) => d && !d.isApproved);
    setPendingLands(pending);
    setLoading(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!landId) return;
    await onSubmit(landId);
    await loadPendingLands(); // Refresh list
  };

  const handleQuickApprove = async (id) => {
    setLandId(id);
    await onSubmit(id);
    await loadPendingLands();
  };

  return (
    <div className="card">
      <div className="card-header">
        <h2 className="card-title">🏛️ Government Authority Panel</h2>
        <p className="card-desc">
          As the government authority, you can approve registered land parcels. Only
          approved land can be transferred between owners.
        </p>
      </div>

      {/* Quick approve from list */}
      {loading && <div className="loading-spinner">⏳ Loading pending lands…</div>}

      {!loading && pendingLands.length === 0 && (
        <div className="empty-state">✅ No lands pending approval</div>
      )}

      {!loading && pendingLands.length > 0 && (
        <div className="pending-list">
          <h4 className="pending-title">Pending Approvals ({pendingLands.length})</h4>
          {pendingLands.map((land) => (
            <div className="pending-item" key={land.landId}>
              <div className="pending-info">
                <span className="pending-id">Land #{land.landId}</span>
                <span className="pending-loc">{land.location}</span>
                <span className="pending-area">{land.area} sq.m</span>
                <span className="pending-owner mono" title={land.owner}>
                  {land.owner.slice(0, 8)}…{land.owner.slice(-6)}
                </span>
              </div>
              <button
                className="btn-approve"
                onClick={() => handleQuickApprove(land.landId)}
              >
                Approve ✅
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Manual approval by ID */}
      <form className="form inline-form" onSubmit={handleSubmit}>
        <div className="field flex-grow">
          <label>Approve by Land ID</label>
          <input
            type="number"
            placeholder="Enter land ID..."
            value={landId}
            onChange={(e) => setLandId(e.target.value)}
            min="1"
            required
          />
        </div>
        <button type="submit" className="btn-primary align-end">
          Approve ✅
        </button>
      </form>
    </div>
  );
}
