import { AnalyticsCharts } from "./AnalyticsCharts";
import { CityTelemetryMap } from "./CityTelemetryMap";
import { fillClass, pillClass, priorityLabel } from "../utils/status";

const Empty = ({ icon, text }) => (
  <div className="empty">
    <span>{icon}</span>
    <p>{text}</p>
  </div>
);

export function DashboardView({
  bins,
  reports,
  collections,
  routes,
  optimizedRoute,
  serviceHealth,
  demoMode,
  onNavigate,
  onQuickEmptyBin,
  onQuickReportStatus,
  onQuickOptimize,
  userRole,
}) {
  const criticalBins = bins.filter((b) => Number(b.fillLevel) >= 80);
  const pendingReports = reports.filter((r) => r.status === "PENDING");
  const onlineCount = Object.values(serviceHealth).filter(Boolean).length;

  return (
    <>
      <div className="stats">
        <div className="stat" onClick={() => onNavigate("bins")} style={{ cursor: "pointer" }}>
          <div className="stat-ico">🗑️</div>
          <div className="stat-meta">
            <span>Total IoT Bins</span>
            <strong>{bins.length}</strong>
            <small className="stat-sub">{criticalBins.length} critical (80%+)</small>
          </div>
        </div>

        <div className="stat" onClick={() => onNavigate("reports")} style={{ cursor: "pointer" }}>
          <div className="stat-ico amber">📢</div>
          <div className="stat-meta">
            <span>Citizen Reports</span>
            <strong>{reports.length}</strong>
            <small className="stat-sub">{pendingReports.length} pending</small>
          </div>
        </div>

        <div className="stat" onClick={() => onNavigate("collections")} style={{ cursor: "pointer" }}>
          <div className="stat-ico blue">🚛</div>
          <div className="stat-meta">
            <span>Collections</span>
            <strong>{collections.length}</strong>
            <small className="stat-sub">Pickups logged</small>
          </div>
        </div>

        <div
          className="stat"
          onClick={() => userRole === "ADMIN" && onNavigate("routes")}
          style={{ cursor: userRole === "ADMIN" ? "pointer" : "default" }}
        >
          <div className="stat-ico violet">🗺️</div>
          <div className="stat-meta">
            <span>Transit Routes</span>
            <strong>{routes.length}</strong>
            <small className="stat-sub">AI optimizer ready</small>
          </div>
        </div>

        <div className="stat">
          <div className="stat-ico rose">📡</div>
          <div className="stat-meta">
            <span>Gateway Status</span>
            <strong className={demoMode ? "warn-text" : onlineCount > 0 ? "ok" : "err-text"}>
              {demoMode ? "Demo Sandbox" : `${onlineCount}/4 Online`}
            </strong>
            <small className="stat-sub">{demoMode ? "Simulated state" : "Port 8090"}</small>
          </div>
        </div>
      </div>

      {/* ANALYTICS CHARTS */}
      <AnalyticsCharts bins={bins} reports={reports} collections={collections} />

      {/* INTERACTIVE CITY MAP */}
      <div style={{ marginTop: "22px" }}>
        <CityTelemetryMap
          bins={bins}
          reports={reports}
          optimizedRoute={optimizedRoute}
          onSelectBinAction={onQuickEmptyBin}
          onSelectReportAction={(rep) =>
            onQuickReportStatus(rep, rep.status === "PENDING" ? "IN_PROGRESS" : "RESOLVED")
          }
          compact
        />
      </div>

      {/* URGENT ALERTS ACTION STRIP */}
      {(criticalBins.length > 0 || pendingReports.length > 0) && (
        <div className="panel alert-panel">
          <div className="panel-head">
            <div>
              <h2>⚠️ Immediate Dispatch Alerts</h2>
              <small>Bins above 80% threshold and unaddressed citizen complaints</small>
            </div>
            {userRole === "ADMIN" && (
              <button
                type="button"
                className="btn btn-sm"
                onClick={() => onQuickOptimize("Priority Overflow Dispatch")}
              >
                ⚡ Auto-Plan Priority Route
              </button>
            )}
          </div>
          <div className="panel-body">
            <div className="alert-chips-grid">
              {criticalBins.slice(0, 4).map((b) => (
                <div className="alert-item" key={`alert-bin-${b.id || b.binCode}`}>
                  <div>
                    <span className="mono">{b.binCode}</span> • <b>{b.fillLevel}%</b>
                    <div className="alert-item-loc">{b.location}</div>
                  </div>
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    onClick={() => onQuickEmptyBin(b)}
                  >
                    Empty Now
                  </button>
                </div>
              ))}
              {pendingReports.slice(0, 4).map((r) => (
                <div className="alert-item" key={`alert-rep-${r.id}`}>
                  <div>
                    <b>{r.location}</b> • <span className={priorityLabel(r.priority).cls}>{priorityLabel(r.priority).text}</span>
                    <div className="alert-item-loc">{r.description}</div>
                  </div>
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    onClick={() => onQuickReportStatus(r, "IN_PROGRESS")}
                  >
                    Dispatch
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* BINS PREVIEW PANEL */}
      <div className="panel">
        <div className="panel-head">
          <h2>Recent IoT Bins Status</h2>
          <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
            <span className="count-chip">{bins.length} total</span>
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => onNavigate("bins")}>
              View All →
            </button>
          </div>
        </div>

        {bins.length === 0 ? (
          <Empty icon="🗑️" text="No bins registered in system." />
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Bin Code</th>
                  <th>Location</th>
                  <th>Fill Level</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {bins.slice(0, 6).map((b) => (
                  <tr key={b.id || b.binCode}>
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
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* REPORTS PREVIEW PANEL */}
      <div className="panel">
        <div className="panel-head">
          <h2>Latest Complaints</h2>
          <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
            <span className="count-chip">{reports.length} total</span>
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => onNavigate("reports")}>
              View All →
            </button>
          </div>
        </div>
        <div className="panel-body">
          {reports.length === 0 ? (
            <Empty icon="📢" text="No citizen complaints reported yet." />
          ) : (
            <div className="report-grid">
              {reports.slice(0, 6).map((r) => (
                <div className="report" key={r.id}>
                  <div style={{ display: "flex", justifyContent: "space-between", gap: "8px" }}>
                    <h3>{r.location}</h3>
                    <span className={priorityLabel(r.priority).cls}>{priorityLabel(r.priority).text}</span>
                  </div>
                  <p>{r.description}</p>
                  <p style={{ fontSize: 12, color: "var(--muted)" }}>👤 {r.citizenName}</p>
                  <div className="report-foot">
                    <span className={pillClass(r.status)}>{r.status}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </>
  );
}
