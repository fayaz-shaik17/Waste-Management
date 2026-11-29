import { useState } from "react";
import axios from "axios";

const postAuth = async (endpoint, payload) => {
  try {
    return await axios.post(`/auth${endpoint}`, payload);
  } catch (err) {
    if (!err.response) {
      return await axios.post(`http://127.0.0.1:8090/auth${endpoint}`, payload);
    }
    throw err;
  }
};

export default function Auth({ onLoggedIn, addToast }) {
  const [mode, setMode] = useState("login"); // "login" | "register" | "forgot" | "reset"
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [role, setRole] = useState("USER"); // Default role
  const [resetToken, setResetToken] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ text: "", type: "" });

  const notify = (text, type = "error") => {
    setMessage({ text, type });
    if (addToast) {
      addToast(text, type);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage({ text: "", type: "" });

    if (mode === "register") {
      if (password !== confirmPassword) {
        notify("Passwords do not match", "error");
        return;
      }
      setLoading(true);
      try {
        await postAuth("/register", {
          username,
          email,
          password,
          role: role || "USER",
        });

        notify("Registration successful! Please sign in with your credentials.", "success");
        setMode("login");
        setPassword("");
        setConfirmPassword("");
      } catch (error) {
        const err = error.response?.data?.message || error.response?.data || error.message || "Registration failed";
        notify(String(err), "error");
      } finally {
        setLoading(false);
      }
    } else if (mode === "login") {
      setLoading(true);
      try {
        const response = await postAuth("/login", {
          username,
          password,
        });

        const authData = response.data;
        if (!authData.token) {
          throw new Error("Authorization token was not issued by backend.");
        }

        const cleanToken = String(authData.token || "")
          .replace(/^Bearer\s+/i, "")
          .trim();

        const userObj = {
          username: authData.username || username,
          email: authData.email || "",
          role: authData.role || "USER",
          token: cleanToken,
        };

        // Store cleanly in localStorage
        localStorage.removeItem("swm_demo_mode");
        localStorage.setItem("swm_token", cleanToken);
        localStorage.setItem("swm_user", JSON.stringify(userObj));
        localStorage.setItem("swm_role", userObj.role);

        notify(`Welcome back, ${userObj.username}!`, "success");
        onLoggedIn(userObj);
      } catch (error) {
        const err = error.response?.data?.message || error.response?.data || error.message || "Invalid credentials";
        notify(String(err), "error");
      } finally {
        setLoading(false);
      }
    } else if (mode === "forgot") {
      setLoading(true);
      try {
        const res = await postAuth("/forgot-password", { email: email || username });
        const data = res.data;
        notify(data.message || "Password reset token generated!", "success");
        if (data.resetToken) {
          setResetToken(data.resetToken);
        }
        setMode("reset");
      } catch (error) {
        const err = error.response?.data?.message || error.response?.data || error.message || "Failed to process forgot password request.";
        notify(String(err), "error");
      } finally {
        setLoading(false);
      }
    } else if (mode === "reset") {
      if (password !== confirmPassword) {
        notify("Passwords do not match", "error");
        return;
      }
      setLoading(true);
      try {
        const res = await postAuth("/reset-password", {
          email: email || username,
          newPassword: password,
        });
        notify(res.data?.message || "Password reset successfully! Please sign in.", "success");
        setMode("login");
        setPassword("");
        setConfirmPassword("");
      } catch (error) {
        const err = error.response?.data?.message || error.response?.data || error.message || "Password reset failed.";
        notify(String(err), "error");
      } finally {
        setLoading(false);
      }
    }
  };

  return (
    <div style={styles.page}>
      <div style={styles.card}>
        <div style={styles.logo}>♻️</div>
        <h1 style={styles.title}>Smart Waste</h1>
        <p style={styles.subtitle}>Municipal Waste Management Telemetry Portal</p>

        <div style={styles.tabs}>
          <button
            type="button"
            style={mode === "login" ? styles.activeTab : styles.tab}
            onClick={() => {
              setMode("login");
              setMessage({ text: "", type: "" });
            }}
          >
            Login
          </button>
          <button
            type="button"
            style={mode === "register" ? styles.activeTab : styles.tab}
            onClick={() => {
              setMode("register");
              setMessage({ text: "", type: "" });
            }}
          >
            Register
          </button>
          <button
            type="button"
            style={mode === "forgot" || mode === "reset" ? styles.activeTab : styles.tab}
            onClick={() => {
              setMode("forgot");
              setMessage({ text: "", type: "" });
            }}
          >
            Forgot Password
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          {(mode === "login" || mode === "register" || mode === "forgot" || mode === "reset") && (
            <div>
              <label style={styles.label}>
                {mode === "forgot" || mode === "reset" ? "Email or Username" : "Username"}
              </label>
              <input
                style={styles.input}
                type="text"
                placeholder={mode === "forgot" || mode === "reset" ? "Enter your email or username" : "Enter username"}
                value={mode === "forgot" || mode === "reset" ? email || username : username}
                onChange={(e) => {
                  setUsername(e.target.value);
                  setEmail(e.target.value);
                }}
                required
              />
            </div>
          )}

          {mode === "register" && (
            <div>
              <label style={styles.label}>Email Address</label>
              <input
                style={styles.input}
                type="email"
                placeholder="operator@ecoclean.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />

              <label style={styles.label}>Assign Role</label>
              <select
                style={styles.select}
                value={role}
                onChange={(e) => setRole(e.target.value)}
              >
                <option value="USER">👤 USER (Standard Municipal Operator)</option>
                <option value="ADMIN">👑 ADMIN (Full System Administrator)</option>
              </select>
            </div>
          )}

          {(mode === "login" || mode === "register" || mode === "reset") && (
            <div>
              <label style={styles.label}>
                {mode === "reset" ? "New Password" : "Password"}
              </label>
              <input
                style={styles.input}
                type="password"
                placeholder={mode === "reset" ? "Enter new password" : "Enter password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
          )}

          {(mode === "register" || mode === "reset") && (
            <div>
              <label style={styles.label}>Confirm Password</label>
              <input
                style={styles.input}
                type="password"
                placeholder="Confirm password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
              />
            </div>
          )}

          {mode === "reset" && resetToken && (
            <div style={styles.tokenNotice}>
              <small>Reset Security Token: <code>{resetToken}</code></small>
            </div>
          )}

          {message.text && (
            <div
              style={
                message.type === "success"
                  ? styles.successMessage
                  : styles.errorMessage
              }
            >
              {message.text}
            </div>
          )}

          <button style={styles.submit} type="submit" disabled={loading}>
            {loading
              ? "Processing..."
              : mode === "login"
              ? "Sign In"
              : mode === "register"
              ? "Create Account"
              : mode === "forgot"
              ? "Request Reset Link"
              : "Set New Password"}
          </button>
        </form>

        {mode === "login" && (
          <div style={styles.linkRow}>
            <button
              type="button"
              style={styles.textLink}
              onClick={() => {
                setMode("forgot");
                setMessage({ text: "", type: "" });
              }}
            >
              Forgot your password?
            </button>
          </div>
        )}

        <div style={styles.demoBox}>
          <div style={styles.demoTitle}>Quick Stage Demo (Offline Sandbox)</div>
          <div style={styles.demoBtnRow}>
            <button
              type="button"
              style={styles.demoBtn}
              onClick={() => {
                const adminUser = {
                  username: "hackathon-admin",
                  email: "admin@ecoclean.city",
                  role: "ADMIN",
                  token: "demo-sandbox-token",
                  isDemo: true,
                };
                localStorage.setItem("swm_user", JSON.stringify(adminUser));
                localStorage.setItem("swm_role", "ADMIN");
                localStorage.setItem("swm_demo_mode", "true");
                notify("Entered Demo Sandbox as ADMIN!", "success");
                onLoggedIn(adminUser);
              }}
            >
              👑 Preview as Admin
            </button>
            <button
              type="button"
              style={styles.demoBtn}
              onClick={() => {
                const opUser = {
                  username: "field-operator",
                  email: "operator@ecoclean.city",
                  role: "USER",
                  token: "demo-sandbox-token",
                  isDemo: true,
                };
                localStorage.setItem("swm_user", JSON.stringify(opUser));
                localStorage.setItem("swm_role", "USER");
                localStorage.setItem("swm_demo_mode", "true");
                notify("Entered Demo Sandbox as Operator!", "success");
                onLoggedIn(opUser);
              }}
            >
              👤 Preview as Operator
            </button>
          </div>
        </div>

        <p style={styles.footer}>
          EcoClean Microservice Gateway Security • JWT Authentication
        </p>
      </div>
    </div>
  );
}

const styles = {
  page: {
    minHeight: "100vh",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    background: "linear-gradient(135deg, #071e19 0%, #123c32 100%)",
    padding: "20px",
    fontFamily: "system-ui, -apple-system, sans-serif",
  },
  card: {
    width: "100%",
    maxWidth: "440px",
    background: "#ffffff",
    borderRadius: "20px",
    padding: "36px",
    boxShadow: "0 25px 70px rgba(0, 0, 0, 0.35)",
  },
  logo: {
    textAlign: "center",
    fontSize: "48px",
  },
  title: {
    textAlign: "center",
    color: "#123c32",
    margin: "8px 0 4px",
    fontSize: "26px",
    fontWeight: "700",
  },
  subtitle: {
    textAlign: "center",
    color: "#64748b",
    fontSize: "13.5px",
    marginBottom: "24px",
  },
  tabs: {
    display: "flex",
    gap: "6px",
    marginBottom: "24px",
    background: "#f1f5f9",
    padding: "4px",
    borderRadius: "10px",
  },
  tab: {
    flex: 1,
    padding: "10px 6px",
    border: "none",
    background: "transparent",
    color: "#64748b",
    borderRadius: "7px",
    cursor: "pointer",
    fontWeight: "600",
    fontSize: "12.5px",
    transition: "all 0.15s",
  },
  activeTab: {
    flex: 1,
    padding: "10px 6px",
    border: "none",
    background: "#15803d",
    color: "#ffffff",
    borderRadius: "7px",
    cursor: "pointer",
    fontWeight: "600",
    fontSize: "12.5px",
    boxShadow: "0 2px 8px rgba(21, 128, 61, 0.3)",
  },
  label: {
    display: "block",
    marginBottom: "6px",
    marginTop: "14px",
    color: "#334155",
    fontWeight: "600",
    fontSize: "13px",
  },
  input: {
    width: "100%",
    boxSizing: "border-box",
    padding: "12px 14px",
    border: "1px solid #cbd5e1",
    borderRadius: "9px",
    fontSize: "14px",
    outline: "none",
    transition: "border-color 0.15s",
  },
  select: {
    width: "100%",
    boxSizing: "border-box",
    padding: "12px 14px",
    border: "1px solid #cbd5e1",
    borderRadius: "9px",
    fontSize: "14px",
    background: "#ffffff",
    outline: "none",
    fontWeight: "500",
  },
  tokenNotice: {
    marginTop: "12px",
    padding: "8px 12px",
    background: "#f0fdf4",
    border: "1px solid #bbf7d0",
    borderRadius: "8px",
    color: "#166534",
  },
  errorMessage: {
    background: "#fef2f2",
    color: "#b91c1c",
    padding: "10px 14px",
    borderRadius: "8px",
    fontSize: "13px",
    marginTop: "16px",
    border: "1px solid #fecaca",
  },
  successMessage: {
    background: "#f0fdf4",
    color: "#15803d",
    padding: "10px 14px",
    borderRadius: "8px",
    fontSize: "13px",
    marginTop: "16px",
    border: "1px solid #bbf7d0",
  },
  submit: {
    width: "100%",
    marginTop: "22px",
    padding: "14px",
    border: "none",
    borderRadius: "9px",
    background: "#15803d",
    color: "#ffffff",
    fontWeight: "700",
    fontSize: "15px",
    cursor: "pointer",
    transition: "background 0.15s",
  },
  linkRow: {
    textAlign: "right",
    marginTop: "12px",
  },
  textLink: {
    background: "none",
    border: "none",
    color: "#15803d",
    fontSize: "13px",
    cursor: "pointer",
    fontWeight: "600",
    textDecoration: "underline",
  },
  footer: {
    textAlign: "center",
    color: "#94a3b8",
    fontSize: "11px",
    marginTop: "18px",
  },
  demoBox: {
    marginTop: "18px",
    padding: "12px",
    borderRadius: "10px",
    background: "#f8fafc",
    border: "1px dashed #cbd5e1",
  },
  demoTitle: {
    fontSize: "11px",
    fontWeight: "700",
    textTransform: "uppercase",
    letterSpacing: "0.6px",
    color: "#64748b",
    textAlign: "center",
    marginBottom: "8px",
  },
  demoBtnRow: {
    display: "flex",
    gap: "8px",
  },
  demoBtn: {
    flex: 1,
    padding: "8px 10px",
    borderRadius: "8px",
    border: "1px solid #cbd5e1",
    background: "#ffffff",
    color: "#0f172a",
    fontSize: "12px",
    fontWeight: "600",
    cursor: "pointer",
  },
};