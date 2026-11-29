import { useEffect, useState, useCallback } from "react";
import axios from "axios";
import Auth from "./Auth";
import SettingsModal from "./SettingsModal";
import { ToastContainer } from "./Toast";
import { DashboardView } from "./components/DashboardView";
import { BinsView } from "./components/BinsView";
import { ReportsView } from "./components/ReportsView";
import { CollectionsView } from "./components/CollectionsView";
import { RoutesView } from "./components/RoutesView";
import {
  DEMO_BINS,
  DEMO_COLLECTIONS,
  DEMO_REPORTS,
  DEMO_ROUTES,
  SAMPLE_FULL_BIN_IMG,
  SAMPLE_STREET_WASTE_IMG,
  computeLocalOptimizedRoute,
  normalizeOptimizeResponse,
} from "./data/demoData";
import { formatError, statusFromFill } from "./utils/status";
import "./App.css";
import "./Toast.css";

axios.interceptors.response.use(
  (response) => response,
  async (error) => {
    const config = error.config;
    if (!error.response && config && !config._retry) {
      config._retry = true;
      if (config.url && config.url.startsWith("/api")) {
        config.url = `http://127.0.0.1:8090${config.url}`;
        return axios(config);
      }
    }
    return Promise.reject(error);
  }
);

const API = "/api";

const MENU = [
  {
    key: "dashboard",
    ico: "🏠",
    label: "Dashboard",
    title: "Municipal Dashboard",
    sub: "Real-time municipal waste telemetry overview",
    roleRequired: null,
  },
  {
    key: "bins",
    ico: "🗑️",
    label: "Bin Monitoring",
    title: "IoT Bin Telemetry",
    sub: "Register, monitor, and track smart garbage bins",
    roleRequired: null,
  },
  {
    key: "reports",
    ico: "📢",
    label: "Citizen Reports",
    title: "Public Complaints",
    sub: "Citizen-reported waste issues and complaints",
    roleRequired: null,
  },
  {
    key: "collections",
    ico: "🚛",
    label: "Waste Collections",
    title: "Driver Pickup Operations",
    sub: "Pickup records and driver assignment workflows",
    roleRequired: null,
  },
  {
    key: "routes",
    ico: "🗺️",
    label: "Collection Routes",
    title: "Route Optimization",
    sub: "Automated transit route planning and stops",
    roleRequired: "ADMIN",
  },
];

function App() {
  const [currentUser, setCurrentUser] = useState(() => {
    const savedUser = localStorage.getItem("swm_user");
    try {
      return savedUser ? JSON.parse(savedUser) : null;
    } catch {
      return null;
    }
  });

  const [demoMode, setDemoMode] = useState(() => {
    return localStorage.getItem("swm_demo_mode") === "true";
  });

  const [toasts, setToasts] = useState([]);
  const [darkMode, setDarkMode] = useState(() => {
    return localStorage.getItem("swm_theme") === "dark";
  });

  const [showSettings, setShowSettings] = useState(false);

  const [bins, setBins] = useState([]);
  const [reports, setReports] = useState([]);
  const [collections, setCollections] = useState([]);
  const [routes, setRoutes] = useState([]);
  const [optimizedRoute, setOptimizedRoute] = useState(null);
  const [serviceHealth, setServiceHealth] = useState({
    bins: true,
    reports: true,
    collections: true,
    routes: true,
  });

  const [activeModule, setActiveModule] = useState("dashboard");
  const [menuOpen, setMenuOpen] = useState(false);

  // Form states
  const [binCode, setBinCode] = useState("");
  const [location, setLocation] = useState("");
  const [fillLevel, setFillLevel] = useState("");

  const [citizenName, setCitizenName] = useState("");
  const [reportLocation, setReportLocation] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState(3);
  const [reportImageUrl, setReportImageUrl] = useState("");
  const [locationStatus, setLocationStatus] = useState("");
  const [latitude, setLatitude] = useState("");
  const [longitude, setLongitude] = useState("");
  const [editingReport, setEditingReport] = useState(null);
  const [editingBin, setEditingBin] = useState(null);

  const [collectionBin, setCollectionBin] = useState("");
  const [collectorName, setCollectorName] = useState("");
  const [collectionDate, setCollectionDate] = useState("");

  const [routeName, setRouteName] = useState("");
  const [startLocation, setStartLocation] = useState("");
  const [endLocation, setEndLocation] = useState("");
  const [assignedVehicle, setAssignedVehicle] = useState("");

  const addToast = useCallback((message, type = "info") => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4500);
  }, []);

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const handleLogout = useCallback(() => {
    localStorage.removeItem("swm_user");
    localStorage.removeItem("swm_token");
    localStorage.removeItem("swm_role");
    localStorage.removeItem("swm_demo_mode");
    delete axios.defaults.headers.common.Authorization;
    setCurrentUser(null);
    setDemoMode(false);
    setOptimizedRoute(null);
    setActiveModule("dashboard");
    addToast("Logged out successfully.", "info");
  }, [addToast]);

  // Axios Authorization Interceptor & 401 Unauthorized Auto-Logout
  useEffect(() => {
    const requestInterceptor = axios.interceptors.request.use(
      (config) => {
        const token = localStorage.getItem("swm_token");
        if (token) {
          if (config.headers && typeof config.headers.set === "function") {
            config.headers.set("Authorization", `Bearer ${token}`);
          } else {
            config.headers = config.headers || {};
            config.headers["Authorization"] = `Bearer ${token}`;
          }
        }
        return config;
      },
      (error) => Promise.reject(error)
    );

    const responseInterceptor = axios.interceptors.response.use(
      (response) => response,
      (error) => {
        if (error.response && error.response.status === 401) {
          const isAuthEndpoint = error.config?.url?.includes("/auth/");
          if (!isAuthEndpoint && localStorage.getItem("swm_token") && !demoMode) {
            addToast("Session expired or unauthorized. Logging out...", "error");
            setTimeout(() => {
              handleLogout();
            }, 1200);
          }
        } else if (error.response && error.response.status === 403) {
          addToast("Access Denied: You do not have permission for this action.", "warning");
        }
        return Promise.reject(error);
      }
    );

    return () => {
      axios.interceptors.request.eject(requestInterceptor);
      axios.interceptors.response.eject(responseInterceptor);
    };
  }, [handleLogout, addToast, demoMode]);

  const toggleDarkMode = () => {
    const nextTheme = !darkMode;
    setDarkMode(nextTheme);
    localStorage.setItem("swm_theme", nextTheme ? "dark" : "light");
    addToast(`Switched to ${nextTheme ? "Dark Mode 🌙" : "Light Mode ☀️"}`, "info");
  };

  const loadDemoDataset = useCallback(() => {
    setBins(DEMO_BINS);
    setReports(DEMO_REPORTS);
    setCollections(DEMO_COLLECTIONS);
    setRoutes(DEMO_ROUTES);
    setOptimizedRoute(computeLocalOptimizedRoute(DEMO_BINS, "Zone-1 Central Express"));
    setServiceHealth({ bins: true, reports: true, collections: true, routes: true });
  }, []);

  const toggleDemoMode = () => {
    const next = !demoMode;
    setDemoMode(next);
    localStorage.setItem("swm_demo_mode", next ? "true" : "false");
    if (next) {
      loadDemoDataset();
      addToast("Switched to Demo Sandbox Mode 🧪", "info");
    } else {
      addToast("Switched to Live Gateway (:8090) 📡", "info");
    }
  };

  const fetchGatewayData = useCallback(async () => {
    const [binsRes, reportsRes, collectionsRes, routesRes] = await Promise.allSettled([
      axios.get(`${API}/bins`),
      axios.get(`${API}/reports`),
      axios.get(`${API}/collections`),
      axios.get(`${API}/routes`),
    ]);

    return { binsRes, reportsRes, collectionsRes, routesRes };
  }, []);

  const applyGatewayResults = useCallback(
    ({ binsRes, reportsRes, collectionsRes, routesRes }) => {
      const nextHealth = {
        bins: binsRes.status === "fulfilled",
        reports: reportsRes.status === "fulfilled",
        collections: collectionsRes.status === "fulfilled",
        routes: routesRes.status === "fulfilled",
      };
      setServiceHealth(nextHealth);

      if (nextHealth.bins) setBins(binsRes.value.data || []);
      else addToast("Bin Service (:8082) is unreachable via Gateway", "warning");

      if (nextHealth.reports) setReports(reportsRes.value.data || []);
      else addToast("Report Service (:8085) is unreachable via Gateway", "warning");

      if (nextHealth.collections) setCollections(collectionsRes.value.data || []);
      else addToast("Collection Service (:8083) is unreachable via Gateway", "warning");

      if (nextHealth.routes) setRoutes(routesRes.value.data || []);
      else addToast("Route Service (:8084) is unreachable via Gateway", "warning");
    },
    [addToast]
  );

  const loadAll = useCallback(async () => {
    if (demoMode || currentUser?.isDemo) {
      loadDemoDataset();
      return;
    }
    try {
      const results = await fetchGatewayData();
      applyGatewayResults(results);
    } catch (error) {
      console.error("API loading error:", error);
    }
  }, [demoMode, currentUser, loadDemoDataset, fetchGatewayData, applyGatewayResults]);

  useEffect(() => {
    if (!currentUser) return undefined;
    let cancelled = false;

    const timer = setTimeout(async () => {
      if (cancelled) return;
      if (demoMode || currentUser.isDemo) {
        loadDemoDataset();
        return;
      }
      try {
        const results = await fetchGatewayData();
        if (!cancelled) {
          applyGatewayResults(results);
        }
      } catch (error) {
        console.error("API loading error:", error);
      }
    }, 0);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [currentUser, demoMode, loadDemoDataset, fetchGatewayData, applyGatewayResults]);

  const refreshDashboard = async () => {
    await loadAll();
    addToast("Dashboard data refreshed!", "success");
  };

  // ============ BIN ACTIONS ============
  const addBin = async (e) => {
    e.preventDefault();
    const numericFill = Number(fillLevel);
    const payload = {
      binCode,
      location,
      fillLevel: numericFill,
      status: statusFromFill(numericFill),
    };

    if (demoMode) {
      setBins((prev) => [{ id: Date.now(), ...payload }, ...prev]);
      addToast("Bin registered in Demo Sandbox!", "success");
      setBinCode("");
      setLocation("");
      setFillLevel("");
      return;
    }

    try {
      await axios.post(`${API}/bins`, payload);
      addToast("Bin registered successfully!", "success");
      setBinCode("");
      setLocation("");
      setFillLevel("");
      const response = await axios.get(`${API}/bins`);
      setBins(response.data);
    } catch (error) {
      addToast(formatError(error, "Failed to add bin."), "error");
    }
  };

  const updateBinFill = async (bin, newFill) => {
    const updated = {
      binCode: bin.binCode,
      location: bin.location,
      fillLevel: newFill,
      status: statusFromFill(newFill),
    };

    if (demoMode) {
      setBins((prev) => prev.map((item) => (item.id === bin.id ? { ...item, ...updated } : item)));
      addToast(`Bin ${bin.binCode} updated to ${newFill}%!`, "success");
      return;
    }

    try {
      await axios.put(`${API}/bins/${bin.id}`, updated);
      addToast(`Bin ${bin.binCode} updated to ${newFill}%!`, "success");
      const response = await axios.get(`${API}/bins`);
      setBins(response.data);
    } catch (error) {
      addToast(formatError(error, "Failed to update bin."), "error");
    }
  };

  const updateBinDetails = async (binId, updatedData) => {
    const payload = {
      ...updatedData,
      status: statusFromFill(updatedData.fillLevel),
    };

    if (demoMode) {
      setBins((prev) => prev.map((item) => (item.id === binId ? { ...item, ...payload } : item)));
      addToast("Bin details updated in Demo Sandbox!", "success");
      setEditingBin(null);
      return;
    }

    try {
      await axios.put(`${API}/bins/${binId}`, payload);
      addToast("Bin details updated successfully!", "success");
      setEditingBin(null);
      const response = await axios.get(`${API}/bins`);
      setBins(response.data);
    } catch (error) {
      addToast(formatError(error, "Failed to update bin."), "error");
    }
  };

  const deleteBin = async (id) => {
    if (!window.confirm("Delete this bin?")) return;

    if (demoMode) {
      setBins((prev) => prev.filter((item) => item.id !== id));
      addToast("Bin removed from Demo Sandbox.", "info");
      return;
    }

    try {
      await axios.delete(`${API}/bins/${id}`);
      addToast("Bin deleted.", "info");
      const response = await axios.get(`${API}/bins`);
      setBins(response.data);
    } catch (error) {
      addToast(formatError(error, "Failed to delete bin."), "error");
    }
  };

  const simulateSensorTick = async () => {
    if (bins.length === 0) {
      addToast("Register a bin first to simulate IoT telemetry.", "warning");
      return;
    }

    const updatedBins = bins.map((b, idx) => {
      const bump = idx % 2 === 0 ? 18 : 12;
      const nextFill = Math.min(100, (Number(b.fillLevel) || 0) + bump);
      return { ...b, fillLevel: nextFill, status: statusFromFill(nextFill) };
    });

    if (demoMode) {
      setBins(updatedBins);
      addToast("IoT sensor tick simulated across all bins!", "success");
      return;
    }

    try {
      await Promise.all(
        updatedBins.map((b) =>
          axios.put(`${API}/bins/${b.id}`, {
            binCode: b.binCode,
            location: b.location,
            fillLevel: b.fillLevel,
            status: b.status,
          })
        )
      );
      const response = await axios.get(`${API}/bins`);
      setBins(response.data);
      addToast("Live IoT telemetry surge pushed to Bin Service!", "success");
    } catch (error) {
      addToast(formatError(error, "Sensor tick failed on gateway."), "error");
    }
  };

  // ============ REPORT ACTIONS ============
  const handleImageFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      addToast("Image size should be under 2MB for fast network transmission.", "warning");
    }
    const reader = new FileReader();
    reader.onload = () => {
      setReportImageUrl(reader.result);
      addToast(`Evidence photo "${file.name}" loaded!`, "success");
    };
    reader.readAsDataURL(file);
  };

  const setSampleImage = (type) => {
    if (type === "bin") {
      setReportImageUrl(SAMPLE_FULL_BIN_IMG);
      addToast("Attached Sample Full Bin Photo 📸", "info");
    } else if (type === "street") {
      setReportImageUrl(SAMPLE_STREET_WASTE_IMG);
      addToast("Attached Sample Street Waste Photo 📸", "info");
    }
  };

  const setPresetGps = (lat = 12.9716, lng = 77.5946, label = "Central Ward 4") => {
    setLatitude(lat);
    setLongitude(lng);
    setLocationStatus(`GPS: ${lat}, ${lng} (${label})`);
    addToast(`Set Demo GPS: ${lat}, ${lng}`, "success");
  };

  const captureLocation = () => {
    if (!navigator.geolocation) {
      setLocationStatus("Geolocation not supported by browser");
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLatitude(pos.coords.latitude);
        setLongitude(pos.coords.longitude);
        setLocationStatus("Location captured successfully!");
        addToast("GPS Location Captured!", "success");
      },
      () => {
        setLocationStatus("Location permission denied");
        addToast("Location permission denied", "warning");
      }
    );
  };

  const addReport = async (e) => {
    e.preventDefault();
    const reportData = {
      citizenName,
      location: reportLocation,
      latitude: Number(latitude) || 12.9716,
      longitude: Number(longitude) || 77.5946,
      imageUrl: reportImageUrl || SAMPLE_FULL_BIN_IMG,
      description,
      priority: Number(priority) || 3,
      status: "PENDING",
    };

    const resetReportForm = () => {
      setCitizenName("");
      setReportLocation("");
      setDescription("");
      setPriority(3);
      setLatitude("");
      setLongitude("");
      setReportImageUrl("");
      setLocationStatus("");
    };

    if (demoMode) {
      setReports((prev) => [{ id: Date.now(), assignedWorker: "", ...reportData }, ...prev]);
      addToast("Report submitted in Demo Sandbox!", "success");
      resetReportForm();
      return;
    }

    try {
      await axios.post(`${API}/reports`, reportData);
      addToast("Report submitted successfully with visual evidence & GPS!", "success");
      resetReportForm();
      const response = await axios.get(`${API}/reports`);
      setReports(response.data);
    } catch (error) {
      addToast(formatError(error, "Failed to submit report."), "error");
    }
  };

  const updateReportFull = async (reportId, updatedData) => {
    if (demoMode) {
      setReports((prev) => prev.map((r) => (r.id === reportId ? { ...r, ...updatedData } : r)));
      addToast("Report updated in Demo Sandbox!", "success");
      setEditingReport(null);
      return;
    }

    try {
      await axios.put(`${API}/reports/${reportId}`, updatedData);
      addToast("Report details updated successfully!", "success");
      setEditingReport(null);
      const response = await axios.get(`${API}/reports`);
      setReports(response.data);
    } catch (error) {
      addToast(formatError(error, "Failed to update report."), "error");
    }
  };

  const updateReportStatus = async (report, nextStatus) => {
    if (demoMode) {
      setReports((prev) => prev.map((r) => (r.id === report.id ? { ...r, status: nextStatus } : r)));
      addToast(`Report status updated to ${nextStatus}!`, "success");
      return;
    }

    try {
      await axios.patch(`${API}/reports/${report.id}/status?status=${encodeURIComponent(nextStatus)}`);
      addToast(`Report status updated to ${nextStatus}!`, "success");
      const response = await axios.get(`${API}/reports`);
      setReports(response.data);
    } catch (error) {
      addToast(formatError(error, "Failed to update report status."), "error");
    }
  };

  const deleteReport = async (id) => {
    if (!window.confirm("Delete this report?")) return;

    if (demoMode) {
      setReports((prev) => prev.filter((r) => r.id !== id));
      addToast("Report deleted.", "info");
      return;
    }

    try {
      await axios.delete(`${API}/reports/${id}`);
      addToast("Report deleted.", "info");
      const response = await axios.get(`${API}/reports`);
      setReports(response.data);
    } catch (error) {
      addToast(formatError(error, "Failed to delete report."), "error");
    }
  };

  // ============ COLLECTION ACTIONS ============
  const addCollection = async (e) => {
    e.preventDefault();
    const payload = {
      binCode: collectionBin,
      collectorName,
      collectionDate: collectionDate || new Date().toISOString().split("T")[0],
      status: "COMPLETED",
    };

    if (demoMode) {
      setCollections((prev) => [{ id: Date.now(), ...payload }, ...prev]);
      setBins((prev) =>
        prev.map((b) => (b.binCode === collectionBin ? { ...b, fillLevel: 0, status: "EMPTY" } : b))
      );
      addToast("Collection recorded & bin reset to 0%!", "success");
      setCollectionBin("");
      setCollectorName("");
      setCollectionDate("");
      return;
    }

    try {
      await axios.post(`${API}/collections`, payload);
      addToast("Collection record created & bin level reset!", "success");
      setCollectionBin("");
      setCollectorName("");
      setCollectionDate("");

      const [cRes, bRes] = await Promise.all([
        axios.get(`${API}/collections`),
        axios.get(`${API}/bins`),
      ]);
      setCollections(cRes.data);
      setBins(bRes.data);
    } catch (error) {
      addToast(formatError(error, "Failed to record collection."), "error");
    }
  };

  const updateCollectionStatus = async (col, nextStatus) => {
    const payload = {
      binCode: col.binCode,
      collectorName: col.collectorName,
      collectionDate: col.collectionDate,
      status: nextStatus,
    };

    if (demoMode) {
      setCollections((prev) => prev.map((c) => (c.id === col.id ? { ...c, status: nextStatus } : c)));
      addToast(`Collection status updated to ${nextStatus}!`, "success");
      return;
    }

    try {
      await axios.put(`${API}/collections/${col.id}`, payload);
      addToast(`Collection status updated to ${nextStatus}!`, "success");
      const response = await axios.get(`${API}/collections`);
      setCollections(response.data);
    } catch (error) {
      addToast(formatError(error, "Failed to update collection."), "error");
    }
  };

  // ============ ROUTE ACTIONS ============
  const addRoute = async (e) => {
    e.preventDefault();
    const payload = {
      routeName,
      startLocation,
      endLocation,
      assignedVehicle,
      status: "PLANNED",
    };

    if (demoMode) {
      setRoutes((prev) => [{ id: Date.now(), ...payload }, ...prev]);
      addToast("Collection route created in Demo Sandbox!", "success");
      setRouteName("");
      setStartLocation("");
      setEndLocation("");
      setAssignedVehicle("");
      return;
    }

    try {
      await axios.post(`${API}/routes`, payload);
      addToast("Collection route created successfully!", "success");
      setRouteName("");
      setStartLocation("");
      setEndLocation("");
      setAssignedVehicle("");

      const response = await axios.get(`${API}/routes`);
      setRoutes(response.data);
    } catch (error) {
      addToast(formatError(error, "Failed to create route."), "error");
    }
  };

  const updateRouteStatus = async (route, nextStatus) => {
    const payload = {
      routeName: route.routeName,
      startLocation: route.startLocation,
      endLocation: route.endLocation,
      assignedVehicle: route.assignedVehicle,
      status: nextStatus,
    };

    if (demoMode) {
      setRoutes((prev) => prev.map((r) => (r.id === route.id ? { ...r, status: nextStatus } : r)));
      addToast(`Route status updated to ${nextStatus}!`, "success");
      return;
    }

    try {
      await axios.put(`${API}/routes/${route.id}`, payload);
      addToast(`Route status updated to ${nextStatus}!`, "success");
      const response = await axios.get(`${API}/routes`);
      setRoutes(response.data);
    } catch (error) {
      addToast(formatError(error, "Failed to update route."), "error");
    }
  };

  const optimizeRoute = async (rName) => {
    const targetName = rName || "Dynamic Zone";
    if (demoMode) {
      const localResult = computeLocalOptimizedRoute(bins, targetName);
      setOptimizedRoute(localResult);
      setActiveModule("routes");
      addToast(`AI Optimizer ordered ${localResult.totalStops} priority stops!`, "success");
      return;
    }

    try {
      const res = await axios.post(`${API}/routes/optimize?routeName=${encodeURIComponent(targetName)}`);
      const normalized = normalizeOptimizeResponse(res.data, bins, targetName);
      setOptimizedRoute(normalized);
      addToast(`Route optimization complete! ${normalized.totalStops} stops ordered.`, "success");
      const rRes = await axios.get(`${API}/routes`);
      setRoutes(rRes.data);
    } catch (error) {
      addToast(formatError(error, "Route optimization failed."), "error");
    }
  };

  const pickModule = (mod) => {
    if (mod.roleRequired && currentUser?.role !== mod.roleRequired) {
      addToast(`Access Restricted: ${mod.label} module requires [${mod.roleRequired}] privilege.`, "warning");
      return;
    }
    setActiveModule(mod.key);
    setMenuOpen(false);
  };

  if (!currentUser) {
    return (
      <Auth
        onLoggedIn={(user) => {
          setDemoMode(Boolean(user.isDemo));
          setCurrentUser(user);
        }}
        addToast={addToast}
      />
    );
  }

  const currentMod = MENU.find((m) => m.key === activeModule) || MENU[0];
  const userRole = currentUser.role || "USER";
  const allServicesDown = !demoMode && Object.values(serviceHealth).every((v) => !v);

  return (
    <div className={`layout ${darkMode ? "dark-theme" : ""}`}>
      <ToastContainer toasts={toasts} removeToast={removeToast} />

      {/* MOBILE TOPBAR */}
      <div className="topbar">
        <button className="hamburger" onClick={() => setMenuOpen(!menuOpen)}>
          ☰
        </button>
        <b>Smart Waste Portal</b>
        <span className={`badge-role-sm role-${userRole.toLowerCase()}`}>
          [{userRole}]
        </span>
      </div>

      {menuOpen && <div className="overlay" onClick={() => setMenuOpen(false)} />}

      {/* SIDEBAR & PINNED BOTTOM-LEFT SETTINGS / PROFILE */}
      <aside className={menuOpen ? "sidebar open" : "sidebar"}>
        <div className="brand">
          <div className="brand-mark">♻️</div>
          <div className="brand-text">
            <b>Smart Waste</b>
            <span>Municipal Telemetry</span>
          </div>
        </div>

        <div className="nav-label">Modules</div>

        {MENU.map((item) => {
          const isRestricted = item.roleRequired && userRole !== item.roleRequired;
          return (
            <button
              key={item.key}
              className={`nav ${activeModule === item.key ? "active" : ""} ${isRestricted ? "disabled" : ""}`}
              onClick={() => pickModule(item)}
            >
              <span className="nav-ico">{item.ico}</span>
              {item.label}
              {isRestricted && <span className="nav-lock">🔒</span>}
            </button>
          );
        })}

        {/* PINNED BOTTOM-LEFT SETTINGS & PROFILE SECTION */}
        <div className="sidebar-bottom-left">
          <div className="user-profile-card">
            <div className="avatar">
              {currentUser.username ? currentUser.username.substring(0, 2).toUpperCase() : "US"}
            </div>

            <div className="user-info">
              <span className="user-name">{currentUser.username || "Operator"}</span>
              <span className="user-email">{currentUser.email || "user@ecoclean.com"}</span>
              <div className="user-role-container">
                <span className={`role-badge role-${userRole.toLowerCase()}`}>
                  [{userRole}]
                </span>
              </div>
            </div>
          </div>

          <div className="profile-actions-row">
            <button
              className="action-btn settings-trigger-btn"
              onClick={() => setShowSettings(true)}
              title="Open Settings"
            >
              ⚙️ Settings
            </button>

            <button
              className="action-btn logout-trigger-btn"
              onClick={handleLogout}
              title="Sign Out"
            >
              🚪 Logout
            </button>
          </div>
        </div>
      </aside>

      {/* MAIN CONTENT AREA */}
      <main className="app">
        <div className="page-head">
          <div>
            <h1>{currentMod.title}</h1>
            <p>{currentMod.sub}</p>
          </div>

          <div className="head-actions">
            <button
              className={`btn btn-ghost ${demoMode ? "demo-active-pill" : ""}`}
              onClick={toggleDemoMode}
              title="Toggle between Live Microservice Gateway and Offline Demo Sandbox"
            >
              {demoMode ? "🧪 Demo Sandbox" : "📡 Live Gateway"}
            </button>

            <button
              className="btn btn-ghost"
              onClick={toggleDarkMode}
              title="Toggle Dark Mode"
            >
              {darkMode ? "☀️ Light" : "🌙 Dark"}
            </button>

            <button className="btn btn-ghost" onClick={refreshDashboard}>
              🔄 Refresh
            </button>
          </div>
        </div>

        {(demoMode || allServicesDown) && (
          <div className={`gateway-banner ${demoMode ? "sandbox" : "offline"}`}>
            {demoMode ? (
              <>
                <span>🧪 <strong>Demo Sandbox Active:</strong> Running with simulated city telemetry & local AI route optimization.</span>
                <button type="button" className="btn btn-ghost btn-sm" onClick={toggleDemoMode}>
                  Switch to Live Gateway
                </button>
              </>
            ) : (
              <>
                <span>⚠️ <strong>Gateway Unreachable (:8090):</strong> Microservices did not respond. Enable Demo Sandbox to preview full features.</span>
                <button type="button" className="btn btn-sm" onClick={toggleDemoMode}>
                  Load Demo Sandbox
                </button>
              </>
            )}
          </div>
        )}

        <div className="page-body">
          {activeModule === "dashboard" && (
            <DashboardView
              bins={bins}
              reports={reports}
              collections={collections}
              routes={routes}
              optimizedRoute={optimizedRoute}
              serviceHealth={serviceHealth}
              demoMode={demoMode}
              onNavigate={setActiveModule}
              onQuickEmptyBin={(b) =>
                updateBinFill(
                  b,
                  Number(b.fillLevel) >= 80 ? 0 : Math.min(100, (Number(b.fillLevel) || 0) + 30)
                )
              }
              onQuickReportStatus={updateReportStatus}
              onQuickOptimize={(name) => {
                optimizeRoute(name);
                setActiveModule("routes");
              }}
              userRole={userRole}
            />
          )}

          {activeModule === "bins" && (
            <BinsView
              bins={bins}
              userRole={userRole}
              binCode={binCode}
              setBinCode={setBinCode}
              location={location}
              setLocation={setLocation}
              fillLevel={fillLevel}
              setFillLevel={setFillLevel}
              editingBin={editingBin}
              setEditingBin={setEditingBin}
              onAddBin={addBin}
              onUpdateBinFill={updateBinFill}
              onUpdateBinDetails={updateBinDetails}
              onDeleteBin={deleteBin}
              onSimulateSensorTick={simulateSensorTick}
            />
          )}

          {activeModule === "reports" && (
            <ReportsView
              reports={reports}
              userRole={userRole}
              citizenName={citizenName}
              setCitizenName={setCitizenName}
              reportLocation={reportLocation}
              setReportLocation={setReportLocation}
              description={description}
              setDescription={setDescription}
              priority={priority}
              setPriority={setPriority}
              reportImageUrl={reportImageUrl}
              setReportImageUrl={setReportImageUrl}
              locationStatus={locationStatus}
              latitude={latitude}
              longitude={longitude}
              editingReport={editingReport}
              setEditingReport={setEditingReport}
              onAddReport={addReport}
              onImageFileChange={handleImageFileChange}
              onSetSampleImage={setSampleImage}
              onCaptureLocation={captureLocation}
              onSetPresetGps={setPresetGps}
              onUpdateReportStatus={updateReportStatus}
              onUpdateReportFull={updateReportFull}
              onDeleteReport={deleteReport}
            />
          )}

          {activeModule === "collections" && (
            <CollectionsView
              collections={collections}
              bins={bins}
              collectionBin={collectionBin}
              setCollectionBin={setCollectionBin}
              collectorName={collectorName}
              setCollectorName={setCollectorName}
              collectionDate={collectionDate}
              setCollectionDate={setCollectionDate}
              onAddCollection={addCollection}
              onUpdateCollectionStatus={updateCollectionStatus}
            />
          )}

          {activeModule === "routes" && (
            <RoutesView
              routes={routes}
              bins={bins}
              reports={reports}
              optimizedRoute={optimizedRoute}
              routeName={routeName}
              setRouteName={setRouteName}
              startLocation={startLocation}
              setStartLocation={setStartLocation}
              endLocation={endLocation}
              setEndLocation={setEndLocation}
              assignedVehicle={assignedVehicle}
              setAssignedVehicle={setAssignedVehicle}
              onAddRoute={addRoute}
              onUpdateRouteStatus={updateRouteStatus}
              onOptimizeRoute={optimizeRoute}
            />
          )}
        </div>
      </main>

      {/* SETTINGS MODAL */}
      {showSettings && (
        <SettingsModal
          currentUser={currentUser}
          onClose={() => setShowSettings(false)}
          darkMode={darkMode}
          toggleDarkMode={toggleDarkMode}
          demoMode={demoMode}
          onToggleDemoMode={toggleDemoMode}
          addToast={addToast}
        />
      )}
    </div>
  );
}

export default App;
