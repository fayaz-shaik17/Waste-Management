import { CityTelemetryMap } from "./CityTelemetryMap";
import { fillClass, pillClass } from "../utils/status";

const Empty = ({ icon, text }) => (
  <div className="empty">
    <span>{icon}</span>
    <p>{text}</p>
  </div>
);

export function RoutesView({
  routes,
  bins,
  reports,
  optimizedRoute,
  routeName,
  setRouteName,
  startLocation,
  setStartLocation,
  endLocation,
  setEndLocation,
  assignedVehicle,
  setAssignedVehicle,
  onAddRoute,
  onUpdateRouteStatus,
  onOptimizeRoute,
}) {
  return (
    <>
      <div className="panel">
        <div className="panel-head" style={{ flexWrap: "wrap" }}>
          <div>
            <h2>Dynamic Route Optimization (Admin Only)</h2>
            <small>Queries bin telemetry threshold & generates transit routes</small>
          </div>
          <button
            type="button"
            className="btn btn-sm"
            onClick={() => onOptimizeRoute("Citywide Priority Sweep")}
          >
            ⚡ Run Global AI Optimizer
          </button>
        </div>
        <div className="panel-body">
          <form onSubmit={onAddRoute}>
            <div className="field">
              <label>Route Name</label>
              <input
                placeholder="e.g. Zone-1 Express"
                value={routeName}
                onChange={(e) => setRouteName(e.target.value)}
                required
              />
            </div>
            <div className="field">
              <label>Start Depot</label>
              <input
                placeholder="Central Depot"
                value={startLocation}
                onChange={(e) => setStartLocation(e.target.value)}
                required
              />
            </div>
            <div className="field">
              <label>End Depot</label>
              <input
                placeholder="Disposal Site"
                value={endLocation}
                onChange={(e) => setEndLocation(e.target.value)}
                required
              />
            </div>
            <div className="field">
              <label>Assigned Vehicle</label>
              <input
                placeholder="Truck #TN-01"
                value={assignedVehicle}
                onChange={(e) => setAssignedVehicle(e.target.value)}
              />
            </div>
            <button className="btn" type="submit">
              🗺️ Create Route
            </button>
          </form>
        </div>
      </div>

      {/* VISUAL AI OPTIMIZED ROUTE SEQUENCE PANEL */}
      {optimizedRoute && (
        <div className="panel optimizer-panel">
          <div className="panel-head" style={{ flexWrap: "wrap" }}>
            <div>
              <h2>🤖 AI Optimized Dispatch Itinerary — {optimizedRoute.routeName}</h2>
              <small>{optimizedRoute.strategy}</small>
            </div>
            <div className="optimizer-kpis">
              <span className="opt-kpi">🛑 {optimizedRoute.totalStops} Stops</span>
              <span className="opt-kpi">📏 {optimizedRoute.estimatedDistanceKm} km</span>
              <span className="opt-kpi">⏱️ {optimizedRoute.estimatedTimeMin} min</span>
              <span className="opt-kpi success">🌿 -{optimizedRoute.fuelSavedPercent}% Fuel</span>
            </div>
          </div>
          <div className="panel-body">
            {optimizedRoute.orderedStops.length === 0 ? (
              <Empty icon="✅" text="No bins above threshold require urgent pickup right now." />
            ) : (
              <div className="route-itinerary">
                <div className="itinerary-node depot">
                  <span className="itinerary-badge">START</span>
                  <b>Central Municipal Depot</b>
                  <small>0 min</small>
                </div>

                {optimizedRoute.orderedStops.map((stop) => (
                  <div className="itinerary-node" key={`${stop.binCode}-${stop.stopNumber}`}>
                    <span className="itinerary-badge">#{stop.stopNumber}</span>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
                        <span className="mono">{stop.binCode}</span>
                        <span>{stop.location}</span>
                      </div>
                      <div className="bar-row" style={{ marginTop: "4px" }}>
                        <div className={`bar ${fillClass(stop.fillLevel)}`} style={{ width: "90px" }}>
                          <i style={{ width: `${Math.min(Number(stop.fillLevel) || 0, 100)}%` }} />
                        </div>
                        <b>{stop.fillLevel}%</b>
                      </div>
                    </div>
                    <small>+{stop.estimatedMinutes} min</small>
                  </div>
                ))}

                <div className="itinerary-node disposal">
                  <span className="itinerary-badge">END</span>
                  <b>Eco Disposal & Processing Hub</b>
                  <small>{optimizedRoute.estimatedTimeMin} min</small>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ROUTE MAP VISUALIZATION */}
      <CityTelemetryMap bins={bins} reports={reports} optimizedRoute={optimizedRoute} compact />

      <div className="panel">
        <div className="panel-head">
          <h2>Active & Planned Transit Routes</h2>
          <span className="count-chip">{routes.length} routes</span>
        </div>
        {routes.length === 0 ? (
          <Empty icon="🗺️" text="No collection routes created." />
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Route Name</th>
                  <th>Start Depot</th>
                  <th>End Site</th>
                  <th>Vehicle</th>
                  <th>Status</th>
                  <th>Optimization</th>
                </tr>
              </thead>
              <tbody>
                {routes.map((r) => (
                  <tr key={r.id}>
                    <td data-label="Route Name"><b>{r.routeName}</b></td>
                    <td data-label="Start Depot">{r.startLocation}</td>
                    <td data-label="End Site">{r.endLocation}</td>
                    <td data-label="Vehicle">{r.assignedVehicle || "Unassigned"}</td>
                    <td data-label="Status">
                      <div style={{ display: "flex", gap: "6px", alignItems: "center", flexWrap: "wrap" }}>
                        <span className={pillClass(r.status)}>{r.status}</span>
                        <button
                          className="btn btn-ghost"
                          style={{ padding: "3px 7px", fontSize: "10px", height: "auto" }}
                          onClick={() =>
                            onUpdateRouteStatus(
                              r,
                              r.status === "PLANNED"
                                ? "IN_TRANSIT"
                                : r.status === "IN_TRANSIT"
                                ? "COMPLETED"
                                : "PLANNED"
                            )
                          }
                          title="Update route transit status"
                        >
                          {r.status === "PLANNED"
                            ? "🚛 Start Transit"
                            : r.status === "IN_TRANSIT"
                            ? "✓ Complete Route"
                            : "↺ Reset"}
                        </button>
                      </div>
                    </td>
                    <td data-label="Optimization">
                      <button
                        className="btn btn-ghost btn-sm"
                        onClick={() => onOptimizeRoute(r.routeName)}
                      >
                        ⚡ Run AI Optimizer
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
