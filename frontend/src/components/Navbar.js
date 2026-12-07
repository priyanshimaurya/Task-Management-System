import React, { useState, useRef, useEffect } from "react";
import { Plus, User, LogOut, ChevronDown, Check, UserPlus } from "lucide-react";
import { useAuth } from "../context/AuthContext";

export default function Navbar({ onOpenNewTask, onOpenAuthModal, searchQuery, setSearchQuery }) {
  const { user, users, switchActiveUser, logout } = useAuth();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);

  // Close dropdown on outside click
  useEffect(() => {
    const handleOutsideClick = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, []);

  return (
    <header className="navbar">
      <div className="navbar-left">
        <div className="navbar-search">
          <input
            type="search"
            placeholder="Search projects, tasks, members..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="search-input"
            aria-label="Search"
          />
        </div>
      </div>

      <div className="navbar-right">
        <button
          type="button"
          className="btn btn-primary btn-sm flex-center"
          onClick={onOpenNewTask}
        >
          <Plus size={16} />
          <span>New Task</span>
        </button>

        {/* User Profile / Quick Switcher */}
        <div className="user-dropdown-container" ref={dropdownRef}>
          <button
            type="button"
            className="user-profile-btn"
            onClick={() => setDropdownOpen(!dropdownOpen)}
            aria-expanded={dropdownOpen}
          >
            <div className="avatar-circle">
              {user?.name ? user.name.charAt(0).toUpperCase() : <User size={16} />}
            </div>
            <div className="user-meta-text">
              <span className="user-nav-name">{user?.name || "Sign In"}</span>
              <span className="user-nav-role">{user?.role || "Select account"}</span>
            </div>
            <ChevronDown size={14} className={`chevron-icon ${dropdownOpen ? "open" : ""}`} />
          </button>

          {dropdownOpen && (
            <div className="user-dropdown-menu">
              <div className="dropdown-section-title">ACTIVE ACCOUNT</div>
              {user && (
                <div className="active-user-card">
                  <div className="avatar-circle small">
                    {user.name.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <div className="font-semibold">{user.name}</div>
                    <div className="text-xs text-muted">{user.email}</div>
                  </div>
                </div>
              )}

              <div className="dropdown-section-title">SWITCH PROFILE (TEAM)</div>
              <div className="users-switch-list">
                {users.map((u) => (
                  <button
                    key={u.id}
                    type="button"
                    className={`switch-user-item ${user?.id === u.id ? "selected" : ""}`}
                    onClick={() => {
                      switchActiveUser(u);
                      setDropdownOpen(false);
                    }}
                  >
                    <div className="avatar-circle micro">
                      {u.name.charAt(0).toUpperCase()}
                    </div>
                    <div className="switch-user-details">
                      <span className="switch-name">{u.name}</span>
                      <span className="switch-role text-xs text-muted capitalize">{u.role}</span>
                    </div>
                    {user?.id === u.id && <Check size={14} className="text-primary" />}
                  </button>
                ))}
              </div>

              <div className="dropdown-divider" />

              <button
                type="button"
                className="dropdown-action-btn"
                onClick={() => {
                  setDropdownOpen(false);
                  onOpenAuthModal();
                }}
              >
                <UserPlus size={15} />
                <span>Login or Register New Account</span>
              </button>

              {user && (
                <button
                  type="button"
                  className="dropdown-action-btn text-danger"
                  onClick={() => {
                    setDropdownOpen(false);
                    logout();
                  }}
                >
                  <LogOut size={15} />
                  <span>Sign Out</span>
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
