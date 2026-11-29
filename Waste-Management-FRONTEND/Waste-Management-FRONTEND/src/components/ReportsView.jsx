import { useMemo, useState } from "react";
import { SAMPLE_FULL_BIN_IMG, SAMPLE_RESOLVED_IMG } from "../data/demoData";
import { pillClass, priorityLabel } from "../utils/status";

const Empty = ({ icon, text }) => (
  <div className="empty">
    <span>{icon}</span>
    <p>{text}</p>
  </div>
);

export function ReportsView({
  reports,
  userRole,
  citizenName,
  setCitizenName,
  reportLocation,
  setReportLocation,
  description,
  setDescription,
  priority,
  setPriority,
  reportImageUrl,
  setReportImageUrl,
  locationStatus,
  latitude,
  longitude,
  editingReport,
  setEditingReport,
  onAddReport,
  onImageFileChange,
  onSetSampleImage,
  onCaptureLocation,
  onSetPresetGps,
  onUpdateReportStatus,
  onUpdateReportFull,
  onDeleteReport,
}) {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [lightboxImg, setLightboxImg] = useState(null);

  const filteredReports = useMemo(() => {
    const q = search.trim().toLowerCase();
    return reports.filter((r) => {
      const matchesQ =
        !q ||
        String(r.location || "").toLowerCase().includes(q) ||
        String(r.description || "").toLowerCase().includes(q) ||
        String(r.citizenName || "").toLowerCase().includes(q);
      if (!matchesQ) return false;
      if (statusFilter === "ALL") return true;
      return String(r.status || "").toUpperCase() === statusFilter;
    });
  }, [reports, search, statusFilter]);

  return (
    <>
      <div className="panel">
        <div className="panel-head">
          <h2>File Citizen Waste Complaint</h2>
          <small>Submit public waste issue telemetry with photo evidence & GPS</small>
        </div>
        <div className="panel-body">
          <form onSubmit={onAddReport}>
            <div className="field">
              <label>Citizen Name</label>
              <input
                placeholder="Full name"
                value={citizenName}
                onChange={(e) => setCitizenName(e.target.value)}
                required
              />
            </div>
            <div className="field">
              <label>Location / Area</label>
              <input
                placeholder="Street / Neighborhood / Landmark"
                value={reportLocation}
                onChange={(e) => setReportLocation(e.target.value)}
                required
              />
            </div>
            <div className="field">
              <label>Severity Priority</label>
              <select value={priority} onChange={(e) => setPriority(Number(e.target.value))}>
                <option value={5}>🔴 P5 - Critical Overflow / Hazard</option>
                <option value={4}>🟠 P4 - High Priority</option>
                <option value={3}>🔵 P3 - Medium Priority</option>
                <option value={2}>⚪ P2 - Low Priority</option>
                <option value={1}>⚪ P1 - Routine</option>
              </select>
            </div>
            <div className="field" style={{ gridColumn: "1 / -1" }}>
              <label>Description of Waste</label>
              <input
                placeholder="Describe overflowing bin, waste accumulation, or hazards"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                required
              />
            </div>

            <div className="field" style={{ gridColumn: "1 / -1" }}>
              <label>📸 Waste Photo Evidence (Upload or Demo Preset)</label>
              <div className="upload-container">
                <div style={{ display: "flex", gap: "10px", alignItems: "center", flexWrap: "wrap" }}>
                  <input
                    type="file"
                    id="report-photo-input"
                    accept="image/*"
                    className="file-input-hidden"
                    onChange={onImageFileChange}
                  />
                  <label htmlFor="report-photo-input" className="file-picker-btn">
                    📁 Choose Image from Computer / Phone
                  </label>

                  <div className="sample-preset-row">
                    <span style={{ fontSize: "11px", color: "var(--muted)" }}>Quick Demo Presets:</span>
                    <button
                      type="button"
                      className="sample-preset-btn"
                      onClick={() => onSetSampleImage("bin")}
                    >
                      🗑️ Overflowing Bin Photo
                    </button>
                    <button
                      type="button"
                      className="sample-preset-btn"
                      onClick={() => onSetSampleImage("street")}
                    >
                      🛣️ Street Waste Photo
                    </button>
                  </div>
                </div>

                {reportImageUrl && (
                  <div className="image-preview-wrapper">
                    <img src={reportImageUrl} alt="Evidence preview" />
                    <button
                      type="button"
                      className="image-remove-btn"
                      onClick={() => setReportImageUrl("")}
                      title="Remove attached image"
                    >
                      ✕
                    </button>
                  </div>
                )}
              </div>
            </div>

            <div className="field" style={{ gridColumn: "1 / -1" }}>
              <label>📍 GPS Coordinates (Telemetry Tagging)</label>
              <div className="geo-controls">
                <button type="button" className="btn btn-ghost btn-sm" onClick={onCaptureLocation}>
                  📍 Capture Live GPS
                </button>
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  onClick={() => onSetPresetGps(12.9716, 77.5946, "Smart City Ward 4")}
                >
                  📍 Demo GPS (12.9716, 77.5946)
                </button>
                {locationStatus && <span className="geo-badge">{locationStatus}</span>}
                {latitude && longitude && (
                  <span className="geo-badge">
                    Lat: {Number(latitude).toFixed(4)}, Lng: {Number(longitude).toFixed(4)}
                  </span>
                )}
              </div>
            </div>

            <button className="btn" type="submit" style={{ gridColumn: "1 / -1" }}>
              📢 Submit Complaint with Evidence
            </button>
          </form>
        </div>
      </div>

      <div className="panel">
        <div className="panel-head" style={{ flexWrap: "wrap" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            <h2>All Submitted Complaints</h2>
            <span className="count-chip">{filteredReports.length} of {reports.length}</span>
          </div>

          <div className="toolbar-controls">
            <input
              type="search"
              className="search-input"
              placeholder="Search location, citizen, text..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <div className="filter-pills">
              {["ALL", "PENDING", "IN_PROGRESS", "RESOLVED"].map((st) => (
                <button
                  key={st}
                  type="button"
                  className={`filter-pill ${statusFilter === st ? "active" : ""}`}
                  onClick={() => setStatusFilter(st)}
                >
                  {st === "ALL" ? "All" : st.replace("_", " ")}
                </button>
              ))}
            </div>
          </div>
        </div>
        <div className="panel-body">
          {filteredReports.length === 0 ? (
            <Empty icon="📢" text={reports.length === 0 ? "No reports filed." : "No reports match your filter."} />
          ) : (
            <div className="report-grid">
              {filteredReports.map((r) => {
                const pMeta = priorityLabel(r.priority);
                const beforeImg = r.imageUrl && r.imageUrl !== "no-image" ? r.imageUrl : SAMPLE_FULL_BIN_IMG;
                return (
                  <div className="report" key={r.id}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "8px" }}>
                      <div>
                        <h3 style={{ margin: 0 }}>{r.location}</h3>
                        <p style={{ fontSize: "12px", color: "var(--muted)", margin: "2px 0 0" }}>
                          👤 {r.citizenName || "Citizen"}
                        </p>
                      </div>
                      <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: "4px" }}>
                        <span className={pillClass(r.status)}>{r.status}</span>
                        <span className={pMeta.cls} style={{ fontSize: "10px" }}>{pMeta.text}</span>
                      </div>
                    </div>

                    <p style={{ margin: "6px 0", fontSize: "13.5px" }}>{r.description}</p>
                    {r.assignedWorker && (
                      <p style={{ fontSize: "11.5px", color: "#0284c7", margin: "2px 0" }}>
                        👷 Assigned: {r.assignedWorker}
                      </p>
                    )}

                    {/* GPS Coordinates & Map Link */}
                    <div className="compare-badge-row">
                      <span className="geo-badge">
                        📍 GPS: {r.latitude && Number(r.latitude) !== 0
                          ? `${Number(r.latitude).toFixed(4)}, ${Number(r.longitude).toFixed(4)}`
                          : "12.9716, 77.5946"}
                      </span>
                      {r.latitude && Number(r.latitude) !== 0 && (
                        <a
                          href={`https://maps.google.com/?q=${r.latitude},${r.longitude}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          style={{ fontSize: "11px", color: "#2563eb", textDecoration: "underline" }}
                        >
                          🗺️ View on Maps
                        </a>
                      )}
                    </div>

                    {/* Visual Evidence Photo (Before & After Tracking) */}
                    <div
                      style={{
                        display: "grid",
                        gridTemplateColumns: r.status === "RESOLVED" ? "1fr 1fr" : "1fr",
                        gap: "8px",
                        marginTop: "6px",
                      }}
                    >
                      <div
                        className="report-media"
                        style={{ cursor: "zoom-in" }}
                        onClick={() => setLightboxImg({ src: beforeImg, label: `${r.location} — Before Pickup` })}
                      >
                        <span className="media-tag">📸 Before Pickup</span>
                        <img
                          src={beforeImg}
                          alt="Before Cleanup Evidence"
                          style={{ width: "100%", height: "130px", objectFit: "cover" }}
                        />
                      </div>

                      {r.status === "RESOLVED" && (
                        <div
                          className="report-media"
                          style={{ borderColor: "#16a34a", cursor: "zoom-in" }}
                          onClick={() =>
                            setLightboxImg({ src: SAMPLE_RESOLVED_IMG, label: `${r.location} — Verified Cleared` })
                          }
                        >
                          <span className="media-tag after">✅ After Cleanup</span>
                          <img
                            src={SAMPLE_RESOLVED_IMG}
                            alt="After Cleanup Evidence"
                            style={{ width: "100%", height: "130px", objectFit: "cover" }}
                          />
                        </div>
                      )}
                    </div>

                    {/* Lifecycle Status Pipeline */}
                    <div className="status-tracker-mini">
                      <span className={r.status ? "status-step done" : "status-step"}>① Reported</span>
                      <span>→</span>
                      <span className={r.status === "IN_PROGRESS" || r.status === "RESOLVED" ? "status-step done" : "status-step"}>
                        ② Dispatched
                      </span>
                      <span>→</span>
                      <span className={r.status === "RESOLVED" ? "status-step done" : "status-step"}>
                        ③ Cleared
                      </span>
                    </div>

                    {/* Action Buttons */}
                    <div className="report-foot" style={{ marginTop: "10px" }}>
                      <div style={{ display: "flex", gap: "6px", alignItems: "center", flexWrap: "wrap" }}>
                        {r.status === "PENDING" && (
                          <button
                            className="btn btn-ghost"
                            style={{ padding: "4px 9px", fontSize: "11px", height: "auto" }}
                            onClick={() => onUpdateReportStatus(r, "IN_PROGRESS")}
                            title="Dispatch cleanup crew"
                          >
                            🚛 Dispatch Crew
                          </button>
                        )}
                        {r.status === "IN_PROGRESS" && (
                          <button
                            className="btn btn-ghost"
                            style={{ padding: "4px 9px", fontSize: "11px", height: "auto", color: "#16a34a", borderColor: "#86efac" }}
                            onClick={() => onUpdateReportStatus(r, "RESOLVED")}
                            title="Mark resolved and attach after-cleanup verification"
                          >
                            ✓ Mark Cleared
                          </button>
                        )}
                        {r.status === "RESOLVED" && (
                          <button
                            className="btn btn-ghost"
                            style={{ padding: "4px 9px", fontSize: "11px", height: "auto" }}
                            onClick={() => onUpdateReportStatus(r, "PENDING")}
                            title="Re-open complaint"
                          >
                            ↩ Re-open
                          </button>
                        )}

                        <button
                          className="btn btn-ghost"
                          style={{ padding: "4px 8px", fontSize: "11px", height: "auto" }}
                          onClick={() => setEditingReport(editingReport?.id === r.id ? null : { ...r })}
                          title="Edit complaint description or assign crew"
                        >
                          ✏️ Edit
                        </button>

                        {userRole === "ADMIN" && (
                          <button
                            className="btn btn-danger"
                            style={{ padding: "4px 8px", fontSize: "11px", height: "auto" }}
                            onClick={() => onDeleteReport(r.id)}
                          >
                            Delete
                          </button>
                        )}
                      </div>
                    </div>

                    {/* Inline Edit Form */}
                    {editingReport && editingReport.id === r.id && (
                      <div className="edit-dialog">
                        <b style={{ fontSize: "12px" }}>Update Complaint #{r.id}</b>
                        <input
                          value={editingReport.description || ""}
                          onChange={(e) => setEditingReport({ ...editingReport, description: e.target.value })}
                          placeholder="Edit description"
                          style={{ fontSize: "12px", padding: "6px 8px" }}
                        />
                        <input
                          value={editingReport.assignedWorker || ""}
                          onChange={(e) => setEditingReport({ ...editingReport, assignedWorker: e.target.value })}
                          placeholder="Assign Worker / Driver Name"
                          style={{ fontSize: "12px", padding: "6px 8px" }}
                        />
                        <div style={{ display: "flex", gap: "6px", justifyContent: "flex-end" }}>
                          <button
                            type="button"
                            className="btn btn-ghost btn-sm"
                            onClick={() => setEditingReport(null)}
                          >
                            Cancel
                          </button>
                          <button
                            type="button"
                            className="btn btn-sm"
                            onClick={() => onUpdateReportFull(r.id, editingReport)}
                          >
                            Save Update
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* EVIDENCE IMAGE LIGHTBOX */}
      {lightboxImg && (
        <div className="modal-overlay" onClick={() => setLightboxImg(null)}>
          <div className="modal-card" style={{ maxWidth: "620px" }} onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>📸 {lightboxImg.label}</h2>
              <button className="modal-close-btn" onClick={() => setLightboxImg(null)}>✕</button>
            </div>
            <div className="modal-body" style={{ padding: "14px", textAlign: "center" }}>
              <img
                src={lightboxImg.src}
                alt={lightboxImg.label}
                style={{ width: "100%", maxHeight: "420px", objectFit: "contain", borderRadius: "10px" }}
              />
            </div>
          </div>
        </div>
      )}
    </>
  );
}
