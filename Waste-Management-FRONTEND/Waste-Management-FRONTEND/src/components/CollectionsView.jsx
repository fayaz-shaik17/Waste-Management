import { useMemo, useState } from "react";
import { pillClass } from "../utils/status";

const Empty = ({ icon, text }) => (
  <div className="empty">
    <span>{icon}</span>
    <p>{text}</p>
  </div>
);

export function CollectionsView({
  collections,
  bins,
  collectionBin,
  setCollectionBin,
  collectorName,
  setCollectorName,
  collectionDate,
  setCollectionDate,
  onAddCollection,
  onUpdateCollectionStatus,
}) {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");

  const urgentBins = useMemo(
    () =>
      [...bins]
        .filter((b) => Number(b.fillLevel) >= 50)
        .sort((a, b) => Number(b.fillLevel) - Number(a.fillLevel)),
    [bins]
  );

  const filteredCollections = useMemo(() => {
    const q = search.trim().toLowerCase();
    return collections.filter((c) => {
      const matchesQ =
        !q ||
        String(c.binCode || "").toLowerCase().includes(q) ||
        String(c.collectorName || "").toLowerCase().includes(q);
      if (!matchesQ) return false;
      if (statusFilter === "ALL") return true;
      return String(c.status || "").toUpperCase() === statusFilter;
    });
  }, [collections, search, statusFilter]);

  return (
    <>
      <div className="panel">
        <div className="panel-head">
          <h2>Record Waste Collection</h2>
          <small>Driver collection workflow & automated bin reset</small>
        </div>
        <div className="panel-body">
          {urgentBins.length > 0 && (
            <div className="quick-pick-bar">
              <span className="quick-pick-label">Bins needing pickup:</span>
              {urgentBins.slice(0, 6).map((b) => (
                <button
                  key={b.id || b.binCode}
                  type="button"
                  className={`quick-pick-chip ${collectionBin === b.binCode ? "active" : ""}`}
                  onClick={() => setCollectionBin(b.binCode)}
                >
                  {b.binCode} ({b.fillLevel}%)
                </button>
              ))}
            </div>
          )}

          <form onSubmit={onAddCollection}>
            <div className="field">
              <label>Target Bin Code</label>
              <input
                list="registered-bin-codes"
                placeholder="e.g. BIN-001"
                value={collectionBin}
                onChange={(e) => setCollectionBin(e.target.value)}
                required
              />
              <datalist id="registered-bin-codes">
                {bins.map((b) => (
                  <option key={b.id || b.binCode} value={b.binCode}>
                    {b.location} ({b.fillLevel}%)
                  </option>
                ))}
              </datalist>
            </div>
            <div className="field">
              <label>Driver / Collector Name</label>
              <input
                placeholder="Driver name"
                value={collectorName}
                onChange={(e) => setCollectorName(e.target.value)}
                required
              />
            </div>
            <div className="field">
              <label>Collection Date</label>
              <input
                type="date"
                value={collectionDate}
                onChange={(e) => setCollectionDate(e.target.value)}
              />
            </div>
            <button className="btn" type="submit">
              🚛 Complete Pickup
            </button>
          </form>
        </div>
      </div>

      <div className="panel">
        <div className="panel-head" style={{ flexWrap: "wrap" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            <h2>Collection Records</h2>
            <span className="count-chip">{filteredCollections.length} of {collections.length}</span>
          </div>

          <div className="toolbar-controls">
            <input
              type="search"
              className="search-input"
              placeholder="Search bin or driver..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <div className="filter-pills">
              {["ALL", "COMPLETED", "VERIFIED"].map((st) => (
                <button
                  key={st}
                  type="button"
                  className={`filter-pill ${statusFilter === st ? "active" : ""}`}
                  onClick={() => setStatusFilter(st)}
                >
                  {st === "ALL" ? "All" : st}
                </button>
              ))}
            </div>
          </div>
        </div>

        {filteredCollections.length === 0 ? (
          <Empty
            icon="🚛"
            text={collections.length === 0 ? "No pickups recorded yet." : "No records match your filter."}
          />
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Bin Code</th>
                  <th>Collector</th>
                  <th>Date</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {filteredCollections.map((c) => (
                  <tr key={c.id}>
                    <td data-label="Bin Code"><span className="mono">{c.binCode}</span></td>
                    <td data-label="Collector">{c.collectorName}</td>
                    <td data-label="Date">{c.collectionDate}</td>
                    <td data-label="Status">
                      <span className={pillClass(c.status)}>{c.status}</span>
                    </td>
                    <td data-label="Action">
                      <button
                        className="btn btn-ghost"
                        style={{ padding: "4px 8px", fontSize: "11px", height: "auto" }}
                        onClick={() =>
                          onUpdateCollectionStatus(
                            c,
                            c.status === "COMPLETED" ? "VERIFIED" : "COMPLETED"
                          )
                        }
                        title="Update pickup status"
                      >
                        {c.status === "COMPLETED" ? "Verify Pickup ✓" : "Mark Completed"}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </>
  );
}
