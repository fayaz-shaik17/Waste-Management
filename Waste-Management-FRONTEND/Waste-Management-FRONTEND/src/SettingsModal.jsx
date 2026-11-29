import { useState } from "react";
import axios from "axios";

const API_URL = "";

export default function SettingsModal({
  currentUser,
  onClose,
  darkMode,
  toggleDarkMode,
  demoMode,
  onToggleDemoMode,
  addToast,
}) {
  const [activeTab, setActiveTab] = useState("profile");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handlePasswordReset = async (e) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      addToast("New passwords do not match!", "error");
      return;
    }

    if (demoMode) {
      addToast("Password update simulated in Demo Sandbox mode.", "info");
      setNewPassword("");
      setConfirmPassword("");
      return;
    }

    setLoading(true);
    try {
      await axios.post(`${API_URL}/auth/reset-password`, {
        email: currentUser.username || currentUser.email,
        newPassword,
      });
      addToast("Password updated successfully!", "success");
      setNewPassword("");
      setConfirmPassword("");
    } catch (error) {
      const msg = error.response?.data?.message || error.response?.data || "Failed to update password.";
      addToast(String(msg), "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>⚙️ Settings & Preferences</h2>
          <button className="modal-close-btn" onClick={onClose}>✕</button>
        </div>

        <div className="modal-tabs">
          <button
            className={`modal-tab ${activeTab === "profile" ? "active" : ""}`}
            onClick={() => setActiveTab("profile")}
          >
            👤 Profile Info
          </button>
          <button
            className={`modal-tab ${activeTab === "security" ? "active" : ""}`}
            onClick={() => setActiveTab("security")}
          >
            🔒 Security
          </button>
          <button
            className={`modal-tab ${activeTab === "appearance" ? "active" : ""}`}
            onClick={() => setActiveTab("appearance")}
          >
            🎨 Preferences
          </button>
        </div>

        <div className="modal-body">
          {activeTab === "profile" && (
            <div className="settings-section">
              <div className="profile-summary">
                <div className="avatar-large">
                  {currentUser?.username?.substring(0, 2).toUpperCase() || "US"}
                </div>
                <div>
                  <h3>{currentUser?.username || "Municipal User"}</h3>
                  <p>{currentUser?.email || "user@ecoclean.com"}</p>
                  <span className={`role-badge role-${(currentUser?.role || "USER").toLowerCase()}`}>
                    {currentUser?.role === "ADMIN" ? "👑 ADMIN" : "👤 USER"}
                  </span>
                </div>
              </div>

              <div className="info-box">
                <p><strong>Account Status:</strong> Active & Verified</p>
                <p>
                  <strong>Access Level:</strong>{" "}
                  {currentUser?.role === "ADMIN" ? "Full Administrator Rights" : "Standard Operator Rights"}
                </p>
                <p>
                  <strong>Data Source:</strong>{" "}
                  {demoMode ? "Offline Demo Sandbox (Simulated)" : "Live Microservice Gateway (:8090)"}
                </p>
              </div>
            </div>
          )}

          {activeTab === "security" && (
            <form onSubmit={handlePasswordReset} className="settings-form">
              <div className="field">
                <label>New Password</label>
                <input
                  type="password"
                  placeholder="Enter new password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  required
                />
              </div>

              <div className="field">
                <label>Confirm New Password</label>
                <input
                  type="password"
                  placeholder="Confirm new password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                />
              </div>

              <button className="btn" type="submit" disabled={loading}>
                {loading ? "Updating..." : "Update Password"}
              </button>
            </form>
          )}

          {activeTab === "appearance" && (
            <div className="settings-section" style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
              <div className="theme-toggle-row">
                <div>
                  <h4 style={{ margin: "0 0 4px" }}>Dark Mode Theme</h4>
                  <p style={{ margin: 0, fontSize: "12.5px", color: "var(--muted)" }}>
                    Switch between dark and light color interface theme
                  </p>
                </div>
                <button
                  className={`theme-toggle-btn ${darkMode ? "dark" : "light"}`}
                  onClick={toggleDarkMode}
                >
                  {darkMode ? "🌙 Dark Mode" : "☀️ Light Mode"}
                </button>
              </div>

              <div className="theme-toggle-row">
                <div>
                  <h4 style={{ margin: "0 0 4px" }}>Hackathon Demo Sandbox</h4>
                  <p style={{ margin: 0, fontSize: "12.5px", color: "var(--muted)" }}>
                    Use rich in-memory sample telemetry if backend microservices are offline
                  </p>
                </div>
                <button
                  className={`theme-toggle-btn ${demoMode ? "dark" : "light"}`}
                  onClick={onToggleDemoMode}
                >
                  {demoMode ? "🧪 Sandbox ON" : "📡 Live Gateway"}
                </button>
              </div>
            </div>
          )}
        </div>

        <div className="modal-footer">
          <button className="btn btn-ghost" onClick={onClose}>Close</button>
        </div>
      </div>
    </div>
  );
}
