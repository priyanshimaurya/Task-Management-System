import React from "react";
import {
  LayoutDashboard,
  FolderKanban,
  CheckSquare,
  Calendar,
  Users,
  CheckCircle2,
  Clock,
  AlertCircle
} from "lucide-react";
import { useAuth } from "../context/AuthContext";

export default function Sidebar({ currentTab, setCurrentTab, stats }) {
  const { user } = useAuth();

  const navItems = [
    { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
    { id: "projects", label: "Projects", icon: FolderKanban, badge: stats?.projectsCount },
    { id: "tasks", label: "Tasks & Board", icon: CheckSquare, badge: stats?.tasksCount },
    { id: "calendar", label: "Calendar", icon: Calendar, badge: stats?.eventsCount },
    { id: "team", label: "Team", icon: Users, badge: stats?.usersCount }
  ];

  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <div className="brand-icon">
          <CheckSquare size={22} className="brand-svg" />
        </div>
        <div className="brand-text">
          <span className="brand-title">TaskFlow</span>
          <span className="brand-subtitle">Project & Task Manager</span>
        </div>
      </div>

      <nav className="sidebar-nav">
        <div className="nav-group-title">MENU</div>
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = currentTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              className={`nav-item ${isActive ? "active" : ""}`}
              onClick={() => setCurrentTab(item.id)}
            >
              <Icon size={19} className="nav-icon" />
              <span className="nav-label">{item.label}</span>
              {typeof item.badge === "number" && item.badge > 0 && (
                <span className="nav-badge">{item.badge}</span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Quick Task Summary Widget */}
      {stats && (
        <div className="sidebar-widget">
          <div className="widget-header">
            <span>Task Overview</span>
          </div>
          <div className="widget-stats">
            <div className="mini-stat">
              <span className="mini-stat-label">
                <CheckCircle2 size={14} className="text-success" /> Completed
              </span>
              <span className="mini-stat-val">{stats.completedTasks}</span>
            </div>
            <div className="mini-stat">
              <span className="mini-stat-label">
                <Clock size={14} className="text-warning" /> In Progress
              </span>
              <span className="mini-stat-val">{stats.inProgressTasks}</span>
            </div>
            <div className="mini-stat">
              <span className="mini-stat-label">
                <AlertCircle size={14} className="text-info" /> Pending
              </span>
              <span className="mini-stat-val">{stats.pendingTasks}</span>
            </div>
          </div>
        </div>
      )}

      {/* Active User Footer */}
      <div className="sidebar-user">
        <div className="user-avatar">
          {user?.name ? user.name.charAt(0).toUpperCase() : "U"}
        </div>
        <div className="user-info">
          <span className="user-name">{user?.name || "Guest User"}</span>
          <span className="user-role">{user?.role || "Employee"}</span>
        </div>
      </div>
    </aside>
  );
}
