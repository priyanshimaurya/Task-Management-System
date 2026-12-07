import React, { useState } from "react";
import {
  UserPlus,
  Mail,
  Shield,
  Calendar,
  AlertCircle
} from "lucide-react";
import Modal from "./Modal";
import { useAuth } from "../context/AuthContext";

export default function TeamView({ tasks }) {
  const { users, register, refreshUsers } = useAuth();
  const [modalOpen, setModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    role: "employee"
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.email.trim() || !formData.password.trim()) {
      setError("Please fill all required fields.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      await register(
        formData.name.trim(),
        formData.email.trim(),
        formData.password,
        formData.role
      );
      setModalOpen(false);
      setFormData({ name: "", email: "", password: "", role: "employee" });
      refreshUsers();
    } catch (err) {
      setError(err.message || "Failed to register team member.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="view-container">
      <div className="view-header">
        <div>
          <h1 className="view-title">Team Directory</h1>
          <p className="view-description">
            Manage organization members, workspace roles, and task responsibilities.
          </p>
        </div>
        <button
          type="button"
          className="btn btn-primary flex-center"
          onClick={() => {
            setError("");
            setModalOpen(true);
          }}
        >
          <UserPlus size={16} />
          <span>Add Team Member</span>
        </button>
      </div>

      <div className="team-grid">
        {users.map((member) => {
          const memberTasks = tasks.filter((t) => t.assigned_to_name === member.name);
          const completedTasks = memberTasks.filter((t) => t.status === "completed").length;

          return (
            <div key={member.id} className="team-card">
              <div className="team-card-header">
                <div className="team-avatar">
                  {member.name.charAt(0).toUpperCase()}
                </div>
                <span className={`role-badge role-${member.role || "employee"}`}>
                  <Shield size={12} />
                  <span>{member.role || "Employee"}</span>
                </span>
              </div>

              <h3 className="team-name">{member.name}</h3>
              <div className="team-email-row">
                <Mail size={14} className="text-muted" />
                <span className="team-email">{member.email}</span>
              </div>

              <div className="team-card-divider" />

              <div className="team-stats-row">
                <div className="team-stat-item">
                  <span className="team-stat-val">{memberTasks.length}</span>
                  <span className="team-stat-lbl">Assigned Tasks</span>
                </div>
                <div className="team-stat-item">
                  <span className="team-stat-val text-success">{completedTasks}</span>
                  <span className="team-stat-lbl">Completed</span>
                </div>
              </div>

              {member.created_at && (
                <div className="team-joined-date">
                  <Calendar size={13} className="text-muted" />
                  <span>Joined {new Date(member.created_at).toLocaleDateString()}</span>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Add Member Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Register New Team Member"
        titleId="team-modal-title"
      >
        <form onSubmit={handleSubmit} className="modal-form">
          {error && (
            <div className="alert alert-danger">
              <AlertCircle size={16} />
              <span>{error}</span>
            </div>
          )}

          <div className="form-group">
            <label htmlFor="member_name" className="form-label">
              Full Name <span className="text-danger">*</span>
            </label>
            <input
              id="member_name"
              type="text"
              className="form-input"
              placeholder="e.g. John Doe"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              required
              autoFocus
            />
          </div>

          <div className="form-group">
            <label htmlFor="member_email" className="form-label">
              Email Address <span className="text-danger">*</span>
            </label>
            <input
              id="member_email"
              type="email"
              className="form-input"
              placeholder="e.g. john@example.com"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              required
            />
          </div>

          <div className="form-row-2">
            <div className="form-group">
              <label htmlFor="member_role" className="form-label">
                Role
              </label>
              <select
                id="member_role"
                className="form-input"
                value={formData.role}
                onChange={(e) => setFormData({ ...formData, role: e.target.value })}
              >
                <option value="employee">Employee</option>
                <option value="manager">Manager</option>
                <option value="admin">Admin</option>
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="member_password" className="form-label">
                Temporary Password <span className="text-danger">*</span>
              </label>
              <input
                id="member_password"
                type="password"
                className="form-input"
                placeholder="••••••••"
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                required
              />
            </div>
          </div>

          <div className="modal-form-actions">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => setModalOpen(false)}
              disabled={loading}
            >
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? "Adding..." : "Add Member"}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
