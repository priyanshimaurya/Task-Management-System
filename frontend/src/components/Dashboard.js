import React from "react";
import {
  FolderKanban,
  CheckSquare,
  Clock,
  CheckCircle2,
  Calendar,
  AlertCircle,
  Plus,
  ArrowRight
} from "lucide-react";

export default function Dashboard({
  projects,
  tasks,
  events,
  onOpenNewTask,
  onOpenNewProject,
  onOpenNewEvent,
  onSelectTask,
  onStatusChange,
  setCurrentTab
}) {
  const totalTasks = tasks.length;
  const completedTasks = tasks.filter((t) => t.status === "completed").length;
  const inProgressTasks = tasks.filter((t) => t.status === "in_progress").length;
  const pendingTasks = tasks.filter((t) => t.status === "pending" || !t.status).length;

  const completionPercentage = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  const recentTasks = [...tasks].slice(0, 5);
  const upcomingEvents = [...events].slice(0, 4);

  return (
    <div className="view-container">
      <div className="view-header">
        <div>
          <h1 className="view-title">Dashboard Overview</h1>
          <p className="view-description">
            Real-time project tracking, task execution, and team schedules.
          </p>
        </div>
        <div className="view-actions">
          <button
            type="button"
            className="btn btn-secondary"
            onClick={onOpenNewProject}
          >
            <FolderKanban size={16} />
            <span>New Project</span>
          </button>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={onOpenNewEvent}
          >
            <Calendar size={16} />
            <span>Schedule Event</span>
          </button>
          <button
            type="button"
            className="btn btn-primary"
            onClick={onOpenNewTask}
          >
            <Plus size={16} />
            <span>New Task</span>
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="kpi-grid">
        <div className="kpi-card" onClick={() => setCurrentTab("projects")} role="button" tabIndex={0}>
          <div className="kpi-icon-wrap bg-blue-subtle text-primary">
            <FolderKanban size={24} />
          </div>
          <div className="kpi-details">
            <span className="kpi-label">Total Projects</span>
            <span className="kpi-value">{projects.length}</span>
            <span className="kpi-hint text-muted">Active Workspaces</span>
          </div>
        </div>

        <div className="kpi-card" onClick={() => setCurrentTab("tasks")} role="button" tabIndex={0}>
          <div className="kpi-icon-wrap bg-purple-subtle text-purple">
            <CheckSquare size={24} />
          </div>
          <div className="kpi-details">
            <span className="kpi-label">Total Tasks</span>
            <span className="kpi-value">{totalTasks}</span>
            <span className="kpi-hint text-muted">{completionPercentage}% Completed</span>
          </div>
        </div>

        <div className="kpi-card" onClick={() => setCurrentTab("tasks")} role="button" tabIndex={0}>
          <div className="kpi-icon-wrap bg-amber-subtle text-warning">
            <Clock size={24} />
          </div>
          <div className="kpi-details">
            <span className="kpi-label">In Progress</span>
            <span className="kpi-value">{inProgressTasks}</span>
            <span className="kpi-hint text-warning">Active sprints</span>
          </div>
        </div>

        <div className="kpi-card" onClick={() => setCurrentTab("tasks")} role="button" tabIndex={0}>
          <div className="kpi-icon-wrap bg-green-subtle text-success">
            <CheckCircle2 size={24} />
          </div>
          <div className="kpi-details">
            <span className="kpi-label">Completed</span>
            <span className="kpi-value">{completedTasks}</span>
            <span className="kpi-hint text-success">Resolved tasks</span>
          </div>
        </div>
      </div>

      {/* Progress & Overview Row */}
      <div className="dashboard-grid">
        {/* Left Column: Progress & Recent Tasks */}
        <div className="dashboard-col main-col">
          {/* Progress Card */}
          <div className="card mb-4">
            <div className="card-header">
              <h2 className="card-title">Task Completion Progress</h2>
              <span className="font-semibold text-primary">{completionPercentage}%</span>
            </div>
            <div className="progress-bar-container">
              <div
                className="progress-bar-fill"
                style={{ width: `${completionPercentage}%` }}
              />
            </div>
            <div className="progress-legend">
              <span className="legend-item">
                <span className="legend-dot bg-success" /> Completed ({completedTasks})
              </span>
              <span className="legend-item">
                <span className="legend-dot bg-warning" /> In Progress ({inProgressTasks})
              </span>
              <span className="legend-item">
                <span className="legend-dot bg-muted" /> Pending ({pendingTasks})
              </span>
            </div>
          </div>

          {/* Recent Tasks List */}
          <div className="card">
            <div className="card-header">
              <h2 className="card-title">Recent Tasks</h2>
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() => setCurrentTab("tasks")}
              >
                <span>View all</span>
                <ArrowRight size={14} />
              </button>
            </div>

            {recentTasks.length === 0 ? (
              <div className="empty-state-card">
                <AlertCircle size={32} className="text-muted mb-2" />
                <p>No tasks created yet.</p>
                <button
                  type="button"
                  className="btn btn-primary btn-sm mt-3"
                  onClick={onOpenNewTask}
                >
                  Create your first task
                </button>
              </div>
            ) : (
              <div className="task-compact-list">
                {recentTasks.map((task) => (
                  <div
                    key={task.id}
                    className="task-compact-row"
                    onClick={() => onSelectTask(task)}
                    role="button"
                    tabIndex={0}
                  >
                    <div className="task-compact-info">
                      <span className="task-compact-title">{task.title}</span>
                      <div className="task-compact-meta">
                        {task.project_name && (
                          <span className="tag-project">{task.project_name}</span>
                        )}
                        {task.assigned_to_name && (
                          <span className="meta-assignee">@{task.assigned_to_name}</span>
                        )}
                        {task.due_date && (
                          <span className="meta-due">
                            Due: {new Date(task.due_date).toLocaleDateString()}
                          </span>
                        )}
                      </div>
                    </div>
                    <div
                      className="task-compact-actions"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <select
                        value={task.status || "pending"}
                        onChange={(e) => onStatusChange(task.id, e.target.value)}
                        className={`status-select status-${task.status || "pending"}`}
                        aria-label="Update task status"
                      >
                        <option value="pending">Pending</option>
                        <option value="in_progress">In Progress</option>
                        <option value="completed">Completed</option>
                      </select>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Upcoming Calendar Events & Projects Glance */}
        <div className="dashboard-col side-col">
          {/* Upcoming Events Widget */}
          <div className="card mb-4">
            <div className="card-header">
              <h2 className="card-title">Upcoming Schedule</h2>
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() => setCurrentTab("calendar")}
              >
                <span>Calendar</span>
                <ArrowRight size={14} />
              </button>
            </div>

            {upcomingEvents.length === 0 ? (
              <div className="empty-state-card small">
                <Calendar size={28} className="text-muted mb-2" />
                <p className="text-sm">No scheduled events.</p>
                <button
                  type="button"
                  className="btn btn-secondary btn-xs mt-2"
                  onClick={onOpenNewEvent}
                >
                  Schedule Event
                </button>
              </div>
            ) : (
              <div className="event-compact-list">
                {upcomingEvents.map((ev) => (
                  <div key={ev.id} className="event-compact-card">
                    <div className="event-date-badge">
                      <span className="event-day">
                        {ev.start_date ? new Date(ev.start_date).getDate() : "--"}
                      </span>
                      <span className="event-month">
                        {ev.start_date
                          ? new Date(ev.start_date).toLocaleString("default", { month: "short" })
                          : ""}
                      </span>
                    </div>
                    <div className="event-details">
                      <span className="event-title">{ev.title}</span>
                      <div className="event-meta">
                        <span className={`event-type-pill type-${ev.event_type || "reminder"}`}>
                          {ev.event_type || "Event"}
                        </span>
                        {ev.user_name && <span className="event-host">{ev.user_name}</span>}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Projects Glance */}
          <div className="card">
            <div className="card-header">
              <h2 className="card-title">Projects</h2>
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() => setCurrentTab("projects")}
              >
                <span>All ({projects.length})</span>
                <ArrowRight size={14} />
              </button>
            </div>
            <div className="project-glance-list">
              {projects.slice(0, 4).map((p) => {
                const count = tasks.filter((t) => t.project_id === p.id || t.project_name === p.project_name).length;
                return (
                  <div
                    key={p.id}
                    className="project-glance-item"
                    onClick={() => setCurrentTab("projects")}
                    role="button"
                    tabIndex={0}
                  >
                    <FolderKanban size={16} className="text-primary" />
                    <span className="project-glance-name">{p.project_name}</span>
                    <span className="project-glance-badge">{count} tasks</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
