export function AnalyticsCharts({ bins, reports, collections }) {
  const criticalBins = bins.filter((b) => Number(b.fillLevel) >= 80).length;
  const warningBins = bins.filter((b) => Number(b.fillLevel) >= 50 && Number(b.fillLevel) < 80).length;
  const normalBins = bins.filter((b) => Number(b.fillLevel) > 0 && Number(b.fillLevel) < 50).length;
  const emptyBins = bins.filter((b) => Number(b.fillLevel) <= 0).length;
  const totalBins = bins.length;

  const avgFill =
    totalBins > 0
      ? Math.round(bins.reduce((acc, b) => acc + (Number(b.fillLevel) || 0), 0) / totalBins)
      : 0;

  // Donut segments calculation
  const radius = 52;
  const circumference = 2 * Math.PI * radius;
  const segments = [
    { label: "Critical (80%+)", count: criticalBins, color: "#ef4444" },
    { label: "Moderate (50-79%)", count: warningBins, color: "#f59e0b" },
    { label: "Normal (1-49%)", count: normalBins, color: "#16a34a" },
    { label: "Empty (0%)", count: emptyBins, color: "#94a3b8" },
  ];

  const renderSegments = () => {
    if (totalBins === 0) return null;
    let offset = 0;
    return segments.map((seg) => {
      const length = (seg.count / totalBins) * circumference;
      const el = (
        <circle
          key={seg.label}
          cx="70"
          cy="70"
          r={radius}
          fill="transparent"
          stroke={seg.color}
          strokeWidth="18"
          strokeDasharray={`${length} ${circumference - length}`}
          strokeDashoffset={-offset}
          transform="rotate(-90 70 70)"
        />
      );
      offset += length;
      return el;
    });
  };

  const pendingReports = reports.filter((r) => r.status === "PENDING").length;
  const inProgressReports = reports.filter((r) => r.status === "IN_PROGRESS").length;
  const resolvedReports = reports.filter((r) => r.status === "RESOLVED").length;
  const verifiedPickups = collections.filter((c) => c.status === "VERIFIED").length;
  const completedPickups = collections.filter((c) => c.status === "COMPLETED").length;

  const bars = [
    { label: "Pending Issues", value: pendingReports, color: "#ef4444" },
    { label: "Dispatched Crew", value: inProgressReports, color: "#f59e0b" },
    { label: "Cleared Reports", value: resolvedReports, color: "#16a34a" },
    { label: "Pickups Logged", value: completedPickups, color: "#2563eb" },
    { label: "Verified Pickups", value: verifiedPickups, color: "#0d9488" },
  ];
  const maxBar = Math.max(1, ...bars.map((b) => b.value));

  return (
    <div className="analytics-grid">
      <div className="panel" style={{ marginBottom: 0 }}>
        <div className="panel-head">
          <h2>Fleet Fill-Level Telemetry</h2>
          <span className="count-chip">Avg {avgFill}%</span>
        </div>
        <div className="panel-body">
          <div className="donut-layout">
            <svg width="140" height="140" viewBox="0 0 140 140" aria-label="Bin fill distribution">
              <circle
                cx="70"
                cy="70"
                r={radius}
                fill="transparent"
                stroke="var(--line)"
                strokeWidth="18"
              />
              {renderSegments()}
              <text x="70" y="66" textAnchor="middle" className="donut-value">
                {avgFill}%
              </text>
              <text x="70" y="84" textAnchor="middle" className="donut-sub">
                AVG FILL
              </text>
            </svg>

            <div className="legend-list">
              {segments.map((seg) => (
                <div className="legend-item" key={seg.label}>
                  <span className="legend-dot" style={{ background: seg.color }} />
                  <span className="legend-label">{seg.label}</span>
                  <strong className="legend-count">{seg.count}</strong>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="panel" style={{ marginBottom: 0 }}>
        <div className="panel-head">
          <h2>Operations & Resolution Pipeline</h2>
          <small>Reports & pickup throughput</small>
        </div>
        <div className="panel-body">
          <div className="bar-chart-list">
            {bars.map((bar) => (
              <div className="bar-chart-row" key={bar.label}>
                <div className="bar-chart-meta">
                  <span>{bar.label}</span>
                  <strong>{bar.value}</strong>
                </div>
                <div className="bar-chart-track">
                  <div
                    className="bar-chart-fill"
                    style={{
                      width: `${Math.max(bar.value > 0 ? 8 : 0, (bar.value / maxBar) * 100)}%`,
                      background: bar.color,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
