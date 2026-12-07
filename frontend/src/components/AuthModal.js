import React, { useState } from "react";
import { LogIn, UserPlus, Users, AlertCircle, Check } from "lucide-react";
import Modal from "./Modal";
import { useAuth } from "../context/AuthContext";

export default function AuthModal({ isOpen, onClose }) {
  const { user, users, login, register, switchActiveUser } = useAuth();
  const [tab, setTab] = useState("switch"); // "switch" | "login" | "register"
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // Login form state
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");

  // Register form state
  const [regName, setRegName] = useState("");
  const [regEmail, setRegEmail] = useState("");
  const [regPassword, setRegPassword] = useState("");
  const [regRole, setRegRole] = useState("employee");

  const handleLogin = async (e) => {
    e.preventDefault();
    if (!loginEmail || !loginPassword) {
      setError("Please fill in both email and password.");
      return;
    }
    setLoading(true);
    setError("");
    try {
      await login(loginEmail, loginPassword);
      onClose();
    } catch (err) {
      setError(err.message || "Login failed. Check your credentials.");
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    if (!regName || !regEmail || !regPassword) {
      setError("Please fill in all required fields.");
      return;
    }
    setLoading(true);
    setError("");
    try {
      await register(regName, regEmail, regPassword, regRole);
      // Auto login with new credentials
      try {
        await login(regEmail, regPassword);
      } catch (ignored) {}
      onClose();
    } catch (err) {
      setError(err.message || "Registration failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="User Account & Profiles"
      titleId="auth-modal-title"
      maxWidth="500px"
    >
      <div className="auth-tab-bar">
        <button
          type="button"
          className={`auth-tab-btn ${tab === "switch" ? "active" : ""}`}
          onClick={() => {
            setTab("switch");
            setError("");
          }}
        >
          <Users size={16} />
          <span>Quick Switch</span>
        </button>
        <button
          type="button"
          className={`auth-tab-btn ${tab === "login" ? "active" : ""}`}
          onClick={() => {
            setTab("login");
            setError("");
          }}
        >
          <LogIn size={16} />
          <span>Log In</span>
        </button>
        <button
          type="button"
          className={`auth-tab-btn ${tab === "register" ? "active" : ""}`}
          onClick={() => {
            setTab("register");
            setError("");
          }}
        >
          <UserPlus size={16} />
          <span>Register</span>
        </button>
      </div>

      {error && (
        <div className="alert alert-danger mt-3 mb-3">
          <AlertCircle size={16} />
          <span>{error}</span>
        </div>
      )}

      {/* Quick Switch Tab */}
      {tab === "switch" && (
        <div className="auth-tab-content">
          <p className="text-sm text-muted mb-3">
            Switch between existing team accounts directly to test different roles (Admin, Manager, Employee):
          </p>
          <div className="quick-switch-grid">
            {users.map((u) => {
              const isSelected = user?.id === u.id;
              return (
                <div
                  key={u.id}
                  className={`quick-switch-card ${isSelected ? "selected" : ""}`}
                  onClick={() => {
                    switchActiveUser(u);
                    onClose();
                  }}
                  role="button"
                  tabIndex={0}
                >
                  <div className="avatar-circle">
                    {u.name.charAt(0).toUpperCase()}
                  </div>
                  <div className="quick-switch-meta">
                    <span className="font-semibold text-sm">{u.name}</span>
                    <span className="text-xs text-muted capitalize">{u.role}</span>
                  </div>
                  {isSelected && <Check size={18} className="text-primary ml-auto" />}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Login Tab */}
      {tab === "login" && (
        <form onSubmit={handleLogin} className="auth-tab-content modal-form">
          <div className="form-group">
            <label htmlFor="login_email" className="form-label">Email</label>
            <input
              id="login_email"
              type="email"
              className="form-input"
              placeholder="name@example.com"
              value={loginEmail}
              onChange={(e) => setLoginEmail(e.target.value)}
              required
              autoFocus
            />
          </div>
          <div className="form-group">
            <label htmlFor="login_password" className="form-label">Password</label>
            <input
              id="login_password"
              type="password"
              className="form-input"
              placeholder="••••••••"
              value={loginPassword}
              onChange={(e) => setLoginPassword(e.target.value)}
              required
            />
          </div>
          <div className="modal-form-actions">
            <button type="button" className="btn btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? "Authenticating..." : "Log In"}
            </button>
          </div>
        </form>
      )}

      {/* Register Tab */}
      {tab === "register" && (
        <form onSubmit={handleRegister} className="auth-tab-content modal-form">
          <div className="form-group">
            <label htmlFor="reg_name" className="form-label">Full Name</label>
            <input
              id="reg_name"
              type="text"
              className="form-input"
              placeholder="e.g. Sarah Connor"
              value={regName}
              onChange={(e) => setRegName(e.target.value)}
              required
              autoFocus
            />
          </div>
          <div className="form-group">
            <label htmlFor="reg_email" className="form-label">Email</label>
            <input
              id="reg_email"
              type="email"
              className="form-input"
              placeholder="sarah@example.com"
              value={regEmail}
              onChange={(e) => setRegEmail(e.target.value)}
              required
            />
          </div>
          <div className="form-row-2">
            <div className="form-group">
              <label htmlFor="reg_role" className="form-label">Role</label>
              <select
                id="reg_role"
                className="form-input"
                value={regRole}
                onChange={(e) => setRegRole(e.target.value)}
              >
                <option value="employee">Employee</option>
                <option value="manager">Manager</option>
                <option value="admin">Admin</option>
              </select>
            </div>
            <div className="form-group">
              <label htmlFor="reg_password" className="form-label">Password</label>
              <input
                id="reg_password"
                type="password"
                className="form-input"
                placeholder="••••••••"
                value={regPassword}
                onChange={(e) => setRegPassword(e.target.value)}
                required
              />
            </div>
          </div>
          <div className="modal-form-actions">
            <button type="button" className="btn btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? "Creating..." : "Create Account"}
            </button>
          </div>
        </form>
      )}
    </Modal>
  );
}
