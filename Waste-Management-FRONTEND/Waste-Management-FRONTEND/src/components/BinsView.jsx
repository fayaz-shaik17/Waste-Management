import { Fragment, useMemo, useState } from "react";
import { fillClass, pillClass } from "../utils/status";

const Empty = ({ icon, text }) => (
  <div className="empty">
    <span>{icon}</span>
    <p>{text}</p>
  </div>
);

export function BinsView({
  bins,
  userRole,
  binCode,
  setBinCode,
  location,
  setLocation,
  fillLevel,
  setFillLevel,
  editingBin,
  setEditingBin,
  onAddBin,
  onUpdateBinFill,
  onUpdateBinDetails,
  onDeleteBin,
  onSimulateSensorTick,
}) {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");

  const filteredBins = useMemo(() => {
    const q = search.trim().toLowerCase();
    return bins.filter((b) => {
      const matchesQuery =
        !q ||
        String(b.binCode || "").toLowerCase().includes(q) ||
        String(b.location || "").toLowerCase().includes(q);
      if (!matchesQuery) return false;
      if (statusFilter === "ALL") return true;
      if (statusFilter === "CRITICAL") return Number(b.fillLevel) >= 80;
      if (statusFilter === "MODERATE") return Number(b.fillLevel) >= 50 && Number(b.fillLevel) < 80;
      if (statusFilter === "NORMAL") return Number(b.fillLevel) < 50;
      return true;
    });
  }, [bins, search, statusFilter]);

  return (
    <>
      <div className="panel">
        <div className="panel-head">
          <div>
            <h2>Register Smart IoT Bin</h2>
            <small>Add new bin telemetry endpoint</small>
          </div>
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={onSimulateSensorTick}
            title="Simulate live IoT ultrasonic fill-level telemetry update across bins"
          >
            ⚡ Simulate IoT Telemetry Tick
          </button>
        </div>
        <div className="panel-body">
          <form onSubmit={onAddBin}>
            <div className="field">
              <label>Bin Code</label>
              <input
                placeholder="e.g. BIN-007"
                value={binCode}
                onChange={(e) => setBinCode(e.target.value)}
                required
              />
            </div>
            <div className="field">
              <label>Location</label>
              <input
                placeholder="Street / Sector area"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                required
              />
            </div>
            <div className="field">
              <label>Fill Level (%)</label>
              <input
                type="number"
                min="0"
                max="100"
                placeholder="0 - 100"
                value={fillLevel}
                onChange={(e) => setFillLevel(e.target.value)}
                required
              />
            </div>
            <button className="btn" type="submit">
              + Register Bin
            </button>
          </form>
        </div>
      </div>

      <div className="panel">
        <div className="panel-head" style={{ flexWrap: "wrap" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            <h2>All Registered Bins</h2>
            <span className="count-chip">{filteredBins.length} of {bins.length}</span>
          </div>

          <div className="toolbar-controls">
            <input
              type="search"
              className="search-input"
              placeholder="Search code or street..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <div className="filter-pills">
              {[
                { key: "ALL", label: "All" },
                { key: "CRITICAL", label: "Critical (80%+)" },
                { key: "MODERATE", label: "Moderate" },
                { key: "NORMAL", label: "Normal" },
              ].map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  className={`filter-pill ${statusFilter === tab.key ? "active" : ""}`}
                  onClick={() => setStatusFilter(tab.key)}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {filteredBins.length === 0 ? (
          <Empty icon="🗑️" text={bins.length === 0 ? "No bins registered yet." : "No bins match your filter."} />
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Bin Code</th>
                  <th>Location</th>
                  <th>Fill Level</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {filteredBins.map((b) => (
                  <Fragment key={b.id || b.binCode}>
                    <tr>
                      <td data-label="Bin Code"><span className="mono">{b.binCode}</span></td>
                      <td data-label="Location">{b.location}</td>
                      <td data-label="Fill Level">
                        <div className="bar-row">
                          <div className={`bar ${fillClass(b.fillLevel)}`}>
                            <i style={{ width: `${Math.min(Number(b.fillLevel) || 0, 100)}%` }} />
                          </div>
                          <b>{b.fillLevel}%</b>
                        </div>
                      </td>
                      <td data-label="Status">
                        <span className={pillClass(b.status)}>{b.status}</span>
                      </td>
                      <td data-label="Action">
                        <div style={{ display: "flex", gap: "6px", flexWrap: "wrap", alignItems: "center" }}>
                          <button
                            className="btn btn-ghost"
                            style={{ padding: "4px 8px", fontSize: "11px", height: "auto" }}
                            onClick={() =>
                              onUpdateBinFill(
                                b,
                                b.fillLevel >= 80 ? 0 : Math.min(100, (Number(b.fillLevel) || 0) + 30)
                              )
                            }
                            title="Simulate IoT sensor fill level change"
                          >
                            {b.fillLevel >= 80 ? "Empty (0%)" : "Update (+30%)"}
                          </button>
                          <button
                            className="btn btn-ghost"
                            style={{ padding: "4px 8px", fontSize: "11px", height: "auto" }}
                            onClick={() => setEditingBin(editingBin?.id === b.id ? null : { ...b })}
                            title="Edit bin code or location"
                          >
                            ✏️ Edit
                          </button>
                          {userRole === "ADMIN" && (
                            <button
                              className="btn btn-danger"
                              style={{ padding: "4px 8px", fontSize: "11px", height: "auto" }}
                              onClick={() => onDeleteBin(b.id)}
                            >
                              Delete
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                    {editingBin && editingBin.id === b.id && (
                      <tr key={`edit-${b.id}`}>
                        <td colSpan="5">
                          <div className="inline-edit-row">
                            <span style={{ fontSize: "12px", fontWeight: "600" }}>Update Bin #{b.id}:</span>
                            <input
                              value={editingBin.binCode}
                              onChange={(e) => setEditingBin({ ...editingBin, binCode: e.target.value })}
                              placeholder="Bin Code"
                              style={{ width: "120px", fontSize: "12px", padding: "4px 8px" }}
                            />
                            <input
                              value={editingBin.location}
                              onChange={(e) => setEditingBin({ ...editingBin, location: e.target.value })}
                              placeholder="Location"
                              style={{ flex: 1, fontSize: "12px", padding: "4px 8px" }}
                            />
                            <input
                              type="number"
                              min="0"
                              max="100"
                              value={editingBin.fillLevel}
                              onChange={(e) => setEditingBin({ ...editingBin, fillLevel: Number(e.target.value) })}
                              placeholder="Fill %"
                              style={{ width: "75px", fontSize: "12px", padding: "4px 8px" }}
                            />
                            <button
                              type="button"
                              className="btn btn-sm"
                              onClick={() => onUpdateBinDetails(b.id, editingBin)}
                            >
                              Save
                            </button>
                            <button
                              type="button"
                              className="btn btn-ghost btn-sm"
                              onClick={() => setEditingBin(null)}
                            >
                              Cancel
                            </button>
                          </div>
                        </td>
                      </tr>
                    )}
                  </Fragment>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </>
  );
}
