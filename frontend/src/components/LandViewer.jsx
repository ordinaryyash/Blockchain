// frontend/src/components/LandViewer.jsx
import React, { useState } from "react";

export default function LandViewer({ getLand, getAllLandIds }) {
  const [searchId,   setSearchId]   = useState("");
  const [landData,   setLandData]   = useState(null);
  const [allIds,     setAllIds]     = useState([]);
  const [loading,    setLoading]    = useState(false);
  const [notFound,   setNotFound]   = useState(false);

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!searchId) return;
    setLoading(true);
    setNotFound(false);
    setLandData(null);
    const data = await getLand(searchId);
    if (data) setLandData(data);
    else setNotFound(true);
    setLoading(false);
  };

  const handleLoadAll = async () => {
    setLoading(true);
    const ids = await getAllLandIds();
    setAllIds(ids);
    setLoading(false);
  };

  const shortAddr = (addr) => `${addr.slice(0, 8)}…${addr.slice(-6)}`;

  return (
    <div className="card">
      <div className="card-header">
        <h2 className="card-title">🔍 View Land Details</h2>
        <p className="card-desc">
          Look up any registered land parcel and see its full ownership history.
        </p>
      </div>

      {/* Search form */}
      <form className="form inline-form" onSubmit={handleSearch}>
        <div className="field flex-grow">
          <label>Land ID</label>
          <input
            type="number"
            placeholder="Enter a land ID..."
            value={searchId}
            onChange={(e) => setSearchId(e.target.value)}
            min="1"
            required
          />
        </div>
        <button type="submit" className="btn-primary align-end">
          Search 🔍
        </button>
      </form>

      {loading && <div className="loading-spinner">⏳ Loading…</div>}
      {notFound && <div className="not-found">❌ Land not found. Check the ID and try again.</div>}

      {/* Land details */}
      {landData && (
        <div className="land-details">
          <div className="land-header">
            <h3>Land #{landData.landId}</h3>
            <span className={`status-badge ${landData.isApproved ? "approved" : "pending"}`}>
              {landData.isApproved ? "✅ Approved" : "⏳ Pending Approval"}
            </span>
          </div>

          <div className="detail-grid">
            <div className="detail-item">
              <span className="detail-label">📍 Location</span>
              <span className="detail-value">{landData.location}</span>
            </div>
            <div className="detail-item">
              <span className="detail-label">📐 Area</span>
              <span className="detail-value">{landData.area} sq. m</span>
            </div>
            <div className="detail-item full-width">
              <span className="detail-label">👤 Current Owner</span>
              <span className="detail-value mono">{landData.owner}</span>
            </div>
          </div>

          {/* Ownership History */}
          <div className="history-section">
            <h4 className="history-title">🗂️ Ownership History</h4>
            <div className="history-timeline">
              {landData.ownershipHistory.map((addr, i) => (
                <div className="timeline-item" key={i}>
                  <div className="timeline-dot" />
                  <div className="timeline-content">
                    <span className="timeline-label">
                      {i === 0 ? "Original Owner" : `Transfer #${i}`}
                    </span>
                    <span className="timeline-addr mono" title={addr}>
                      {shortAddr(addr)}
                    </span>
                    {i === landData.ownershipHistory.length - 1 && (
                      <span className="current-tag">Current</span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* All IDs */}
      <div className="all-ids-section">
        <button className="btn-secondary" onClick={handleLoadAll}>
          Load All Registered IDs
        </button>
        {allIds.length > 0 && (
          <div className="id-chips">
            {allIds.map((id) => (
              <button
                key={id}
                className="id-chip"
                onClick={() => { setSearchId(id); }}
              >
                #{id}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
