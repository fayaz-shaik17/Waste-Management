import { useMemo, useState } from "react";

const MAP_W = 820;
const MAP_H = 380;
const DEPOT = { x: 56, y: MAP_H - 48, label: "Central Depot" };
const DISPOSAL_SITE = { x: MAP_W - 60, y: 52, label: "Eco Disposal Hub" };

// Deterministic coordinate helper for items without GPS coordinates
function deterministicPos(seedText, index) {
  const str = String(seedText || `item-${index}`);
  let hash = 0;
  for (let i = 0; i < str.length; i += 1) {
    hash = (hash * 31 + str.charCodeAt(i)) % 10000;
  }
  const lat = 12.93 + ((hash % 60) / 1000);
  const lng = 77.57 + (((Math.floor(hash / 60)) % 75) / 1000);
  return { lat, lng };
}

export function CityTelemetryMap({
  bins = [],
  reports = [],
  optimizedRoute = null,
  onSelectBinAction,
  onSelectReportAction,
  compact = false,
}) {
  const [selectedItem, setSelectedItem] = useState(null);
  const [showBins, setShowBins] = useState(true);
  const [showReports, setShowReports] = useState(true);
  const [showRoute, setShowRoute] = useState(true);

  const { binPoints, reportPoints, routePoints } = useMemo(() => {
    const rawBins = bins.map((b, idx) => {
      const fallback = deterministicPos(b.binCode || b.location, idx);
      const lat = Number(b.latitude) || fallback.lat;
      const lng = Number(b.longitude) || fallback.lng;
      return { ...b, lat, lng, kind: "bin" };
    });

    const rawReports = reports.map((r, idx) => {
      const fallback = deterministicPos(r.location || r.citizenName, idx + 50);
      const lat = Number(r.latitude) || fallback.lat;
      const lng = Number(r.longitude) || fallback.lng;
      return { ...r, lat, lng, kind: "report" };
    });

    const allPoints = [...rawBins, ...rawReports];
    const lats = allPoints.map((p) => p.lat);
    const lngs = allPoints.map((p) => p.lng);

    const minLat = lats.length ? Math.min(...lats, 12.928) : 12.928;
    const maxLat = lats.length ? Math.max(...lats, 12.985) : 12.985;
    const minLng = lngs.length ? Math.min(...lngs, 77.568) : 77.568;
    const maxLng = lngs.length ? Math.max(...lngs, 77.645) : 77.645;

    const padX = 74;
    const padY = 48;
    const spanLng = Math.max(0.015, maxLng - minLng);
    const spanLat = Math.max(0.015, maxLat - minLat);

    const project = (lat, lng) => ({
      x: Math.round(padX + ((lng - minLng) / spanLng) * (MAP_W - padX * 2)),
      y: Math.round(MAP_H - padY - ((lat - minLat) / spanLat) * (MAP_H - padY * 2)),
    });

    const projectedBins = rawBins.map((b) => ({ ...b, ...project(b.lat, b.lng) }));
    const projectedReports = rawReports.map((r) => ({ ...r, ...project(r.lat, r.lng) }));

    const stopNodes = (optimizedRoute?.orderedStops || []).map((stop, idx) => {
      const matched = projectedBins.find((b) => b.binCode === stop.binCode);
      if (matched) {
        return { ...stop, x: matched.x, y: matched.y };
      }
      const fallback = deterministicPos(stop.binCode || stop.location, idx);
      const pos = project(Number(stop.latitude) || fallback.lat, Number(stop.longitude) || fallback.lng);
      return { ...stop, ...pos };
    });

    return {
      binPoints: projectedBins,
      reportPoints: projectedReports,
      routePoints: stopNodes,
    };
  }, [bins, reports, optimizedRoute]);

  const routePathD = useMemo(() => {
    if (!routePoints.length) return "";
    const pts = [DEPOT, ...routePoints, DISPOSAL_SITE];
    return pts.map((p, i) => `${i === 0 ? "M" : "L"} ${p.x} ${p.y}`).join(" ");
  }, [routePoints]);

  const binColor = (fill) => {
    const lvl = Number(fill) || 0;
    if (lvl >= 80) return "#ef4444";
    if (lvl >= 50) return "#f59e0b";
    return "#16a34a";
  };

  return (
    <div className="panel">
      <div className="panel-head" style={{ flexWrap: "wrap" }}>
        <div>
          <h2>Smart City GIS Telemetry Map</h2>
          <small>Interactive GPS ward map for IoT bins, citizen complaints & AI dispatch paths</small>
        </div>

        <div className="map-layer-toggles">
          <button
            type="button"
            className={`map-chip ${showBins ? "active" : ""}`}
            onClick={() => setShowBins((v) => !v)}
          >
            🗑️ Bins ({binPoints.length})
          </button>
          <button
            type="button"
            className={`map-chip ${showReports ? "active" : ""}`}
            onClick={() => setShowReports((v) => !v)}
          >
            📢 Reports ({reportPoints.length})
          </button>
          {routePoints.length > 0 && (
            <button
              type="button"
              className={`map-chip ${showRoute ? "active" : ""}`}
              onClick={() => setShowRoute((v) => !v)}
            >
              🗺️ AI Route ({routePoints.length} stops)
            </button>
          )}
        </div>
      </div>

      <div className="panel-body" style={{ padding: compact ? "14px" : "18px" }}>
        <div className="city-map-shell">
          <svg
            viewBox={`0 0 ${MAP_W} ${MAP_H}`}
            className="city-map-svg"
            role="img"
            aria-label="Municipal smart waste telemetry map"
          >
            <defs>
              <pattern id="wardGrid" width="40" height="40" patternUnits="userSpaceOnUse">
                <path
                  d="M 40 0 L 0 0 0 40"
                  fill="none"
                  stroke="rgba(148, 163, 184, 0.14)"
                  strokeWidth="1"
                />
              </pattern>
            </defs>

            <rect width={MAP_W} height={MAP_H} rx="12" className="map-bg-rect" />
            <rect width={MAP_W} height={MAP_H} rx="12" fill="url(#wardGrid)" />

            {/* Stylized Municipal Arterial Roads & Green Zones */}
            <rect x="300" y="135" width="170" height="90" rx="14" className="map-park" />
            <text x="385" y="184" textAnchor="middle" className="map-zone-label">
              CENTRAL WARD PARK
            </text>

            <line x1="0" y1="115" x2={MAP_W} y2="115" className="map-road" />
            <line x1="0" y1="265" x2={MAP_W} y2="265" className="map-road" />
            <line x1="210" y1="0" x2="210" y2={MAP_H} className="map-road" />
            <line x1="560" y1="0" x2="560" y2={MAP_H} className="map-road" />

            {/* Depot & Disposal Facility Markers */}
            <g transform={`translate(${DEPOT.x}, ${DEPOT.y})`}>
              <rect x="-14" y="-14" width="28" height="28" rx="7" fill="#0f766e" stroke="#fff" strokeWidth="2" />
              <text x="0" y="5" textAnchor="middle" fontSize="13">🏭</text>
              <text x="0" y="27" textAnchor="middle" className="map-node-caption">Depot</text>
            </g>

            <g transform={`translate(${DISPOSAL_SITE.x}, ${DISPOSAL_SITE.y})`}>
              <rect x="-14" y="-14" width="28" height="28" rx="7" fill="#1d4ed8" stroke="#fff" strokeWidth="2" />
              <text x="0" y="5" textAnchor="middle" fontSize="13">♻️</text>
              <text x="0" y="27" textAnchor="middle" className="map-node-caption">Disposal</text>
            </g>

            {/* AI Optimized Route Overlay */}
            {showRoute && routePathD && (
              <g>
                <path d={routePathD} className="map-route-glow" />
                <path d={routePathD} className="map-route-path" />
                {routePoints.map((stop) => (
                  <g key={`stop-${stop.stopNumber}`} transform={`translate(${stop.x}, ${stop.y - 20})`}>
                    <circle r="10" fill="#2563eb" stroke="#fff" strokeWidth="1.5" />
                    <text y="3.5" textAnchor="middle" fontSize="10" fontWeight="700" fill="#fff">
                      {stop.stopNumber}
                    </text>
                  </g>
                ))}
              </g>
            )}

            {/* Bin Telemetry Pins */}
            {showBins &&
              binPoints.map((bin) => {
                const color = binColor(bin.fillLevel);
                const isCritical = Number(bin.fillLevel) >= 80;
                const isSelected = selectedItem?.kind === "bin" && selectedItem.id === bin.id;
                return (
                  <g
                    key={`bin-${bin.id || bin.binCode}`}
                    transform={`translate(${bin.x}, ${bin.y})`}
                    style={{ cursor: "pointer" }}
                    onClick={() => setSelectedItem(bin)}
                  >
                    {isCritical && <circle r="17" fill={color} opacity="0.22" className="map-pulse" />}
                    <circle
                      r={isSelected ? 12 : 9.5}
                      fill={color}
                      stroke="#ffffff"
                      strokeWidth={isSelected ? 3 : 2}
                    />
                    <text y="3" textAnchor="middle" fontSize="8.5" fontWeight="700" fill="#fff">
                      {bin.fillLevel}%
                    </text>
                    <text y="21" textAnchor="middle" className="map-node-caption">
                      {bin.binCode}
                    </text>
                  </g>
                );
              })}

            {/* Citizen Report Pins */}
            {showReports &&
              reportPoints.map((rep) => {
                const isSelected = selectedItem?.kind === "report" && selectedItem.id === rep.id;
                const pinFill =
                  rep.status === "RESOLVED"
                    ? "#10b981"
                    : rep.status === "IN_PROGRESS"
                    ? "#f59e0b"
                    : "#e11d48";
                return (
                  <g
                    key={`rep-${rep.id}`}
                    transform={`translate(${rep.x}, ${rep.y})`}
                    style={{ cursor: "pointer" }}
                    onClick={() => setSelectedItem(rep)}
                  >
                    <polygon
                      points="0,-12 11,7 -11,7"
                      fill={pinFill}
                      stroke="#fff"
                      strokeWidth={isSelected ? 2.5 : 1.5}
                    />
                    <text y="4" textAnchor="middle" fontSize="9" fontWeight="800" fill="#fff">
                      !
                    </text>
                  </g>
                );
              })}
          </svg>

          {/* Map Legend + Inspector Drawer */}
          <div className="map-footer-bar">
            <div className="map-legend">
              <span><i style={{ background: "#ef4444" }} /> Critical Bin (80%+)</span>
              <span><i style={{ background: "#f59e0b" }} /> Moderate Bin (50-79%)</span>
              <span><i style={{ background: "#16a34a" }} /> Normal Bin (&lt;50%)</span>
              <span><i style={{ background: "#e11d48", borderRadius: "2px" }} /> Citizen Alert (▲)</span>
            </div>

            {selectedItem ? (
              <div className="map-inspector">
                {selectedItem.kind === "bin" ? (
                  <>
                    <div>
                      <strong>🗑️ {selectedItem.binCode}</strong> — {selectedItem.location}
                      <span className="map-inspector-meta">
                        Fill: <b>{selectedItem.fillLevel}%</b> • Status: <b>{selectedItem.status}</b> • GPS:{" "}
                        {Number(selectedItem.lat).toFixed(4)}, {Number(selectedItem.lng).toFixed(4)}
                      </span>
                    </div>
                    <div style={{ display: "flex", gap: "6px", alignItems: "center" }}>
                      {onSelectBinAction && (
                        <button
                          type="button"
                          className="btn btn-sm"
                          onClick={() => {
                            onSelectBinAction(selectedItem);
                            setSelectedItem(null);
                          }}
                        >
                          {Number(selectedItem.fillLevel) >= 80 ? "Empty Bin (0%)" : "Simulate +30%"}
                        </button>
                      )}
                      <button
                        type="button"
                        className="btn btn-ghost btn-sm"
                        onClick={() => setSelectedItem(null)}
                      >
                        ✕
                      </button>
                    </div>
                  </>
                ) : (
                  <>
                    <div>
                      <strong>📢 {selectedItem.location}</strong> — {selectedItem.description}
                      <span className="map-inspector-meta">
                        By {selectedItem.citizenName || "Citizen"} • Status: <b>{selectedItem.status}</b> •{" "}
                        <a
                          href={`https://maps.google.com/?q=${selectedItem.lat},${selectedItem.lng}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          style={{ color: "#2563eb" }}
                        >
                          Open Google Maps ↗
                        </a>
                      </span>
                    </div>
                    <div style={{ display: "flex", gap: "6px", alignItems: "center" }}>
                      {onSelectReportAction && selectedItem.status !== "RESOLVED" && (
                        <button
                          type="button"
                          className="btn btn-sm"
                          onClick={() => {
                            onSelectReportAction(selectedItem);
                            setSelectedItem(null);
                          }}
                        >
                          {selectedItem.status === "PENDING" ? "Dispatch Crew" : "Mark Cleared"}
                        </button>
                      )}
                      <button
                        type="button"
                        className="btn btn-ghost btn-sm"
                        onClick={() => setSelectedItem(null)}
                      >
                        ✕
                      </button>
                    </div>
                  </>
                )}
              </div>
            ) : (
              <div className="map-hint">Click any bin marker or alert triangle on the map to inspect telemetry & dispatch actions.</div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
