import React, { useState } from "react";
import {
  CheckSquare,
  Plus,
  LayoutGrid,
  List,
  Filter,
  Search,
  Calendar,
  User,
  FolderKanban,
  AlertCircle,
  MoreVertical,
  CheckCircle2,
  Clock
} from "lucide-react";
import Modal from "./Modal";
import { useAuth } from "../context/AuthContext";

export default function TasksView({
  tasks,
  projects,
  onCreateTask,
  onUpdateTask,
  onDeleteTask,
  onSelectTask,
  selectedProjectId,
  setSelectedProjectId
}) {
  const { user, users } = useAuth();
  const [viewMode, setViewMode] = useState("kanban"); // "kanban" | "list"
  const [statusFilter, setStatusFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    project_id: selectedProjectId || (projects[0]?.id || ""),
    assigned_to: "",
    status: "pending",
    due_date: "",
    user_id: user?.id || 1,
    created_by: user?.id || 1
  });

  const openCreateModal = () => {
    setEditingTask(null);
    setFormData({
      title: "",
      description: "",
      project_id: selectedProjectId || (projects[0]?.id || ""),
      assigned_to: "",
      status: "pending",
      due_date: "",
      user_id: user?.id || (users[0]?.id || 1),
      created_by: user?.id || (users[0]?.id || 1)
    });
    setError("");
    setModalOpen(true);
  };

  const openEditModal = (task, e) => {
    e?.stopPropagation();
    setEditingTask(task);
    setFormData({
      title: task.title,
      description: task.description || "",
      project_id: task.project_id || "",
      assigned_to: task.assigned_to || "",
      status: task.status || "pending",
      due_date: task.due_date ? task.due_date.split("T")[0] : "",
      user_id: task.user_id || user?.id || 1,
      created_by: task.created_by || user?.id || 1
    });
    setError("");
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.title.trim()) {
      setError("Task title is required.");
      return;
    }
    if (!formData.project_id) {
      setError("Please select a project.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      if (editingTask) {
        await onUpdateTask(editingTask.id, {
          title: formData.title,
          description: formData.description,
          status: formData.status,
          assigned_to: formData.assigned_to ? Number(formData.assigned_to) : null,
          due_date: formData.due_date || null
        });
      } else {
        await onCreateTask({
          title: formData.title,
          description: formData.description,
          project_id: Number(formData.project_id),
          assigned_to: formData.assigned_to ? Number(formData.assigned_to) : null,
          status: formData.status,
          due_date: formData.due_date || null,
          user_id: Number(formData.user_id),
          created_by: Number(formData.created_by)
        });
      }
      setModalOpen(false);
    } catch (err) {
      setError(err.message || "Failed to save task.");
    } finally {
      setLoading(false);
    }
  };

  // Filter tasks
  const filteredTasks = tasks.filter((t) => {
    if (selectedProjectId && Number(t.project_id) !== Number(selectedProjectId)) {
      return false;
    }
    if (statusFilter !== "all" && t.status !== statusFilter) {
      return false;
    }
    if (search.trim()) {
      const q = search.toLowerCase();
      const matchTitle = t.title?.toLowerCase().includes(q);
      const matchDesc = t.description?.toLowerCase().includes(q);
      const matchAssignee = t.assigned_to_name?.toLowerCase().includes(q);
      if (!matchTitle && !matchDesc && !matchAssignee) return false;
    }
    return true;
  });

  const columns = [
    { id: "pending", title: "Pending", icon: AlertCircle, colorClass: "column-pending" },
    { id: "in_progress", title: "In Progress", icon: Clock, colorClass: "column-progress" },
    { id: "completed", title: "Completed", icon: CheckCircle2, colorClass: "column-completed" }
  ];

  return (
    <div className="view-container">
      <div className="view-header">
        <div>
          <h1 className="view-title">Tasks & Kanban Board</h1>
          <p className="view-description">
            Track workflow statuses, deadlines, and project deliverables.
          </p>
        </div>
        <div className="view-actions">
          <div className="view-toggle-group">
            <button
              type="button"
              className={`btn btn-toggle ${viewMode === "kanban" ? "active" : ""}`}
              onClick={() => setViewMode("kanban")}
              title="Kanban Board View"
            >
              <LayoutGrid size={16} />
              <span>Board</span>
            </button>
            <button
              type="button"
              className={`btn btn-toggle ${viewMode === "list" ? "active" : ""}`}
              onClick={() => setViewMode("list")}
              title="Table / List View"
            >
              <List size={16} />
              <span>List</span>
            </button>
          </div>
          <button
            type="button"
            className="btn btn-primary flex-center"
            onClick={openCreateModal}
          >
            <Plus size={16} />
            <span>New Task</span>
          </button>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="task-filter-bar">
        <div className="filter-item">
          <FolderKanban size={16} className="text-muted" />
          <select
            value={selectedProjectId || ""}
            onChange={(e) => setSelectedProjectId(e.target.value ? Number(e.target.value) : null)}
            className="filter-select"
          >
            <option value="">All Projects</option>
            {projects.map((p) => (
              <option key={p.id} value={p.id}>
                {p.project_name}
              </option>
            ))}
          </select>
        </div>

        <div className="filter-item">
          <Filter size={16} className="text-muted" />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="filter-select"
          >
            <option value="all">All Statuses</option>
            <option value="pending">Pending</option>
            <option value="in_progress">In Progress</option>
            <option value="completed">Completed</option>
          </select>
        </div>

        <div className="filter-search-wrap">
          <Search size={15} className="text-muted" />
          <input
            type="search"
            placeholder="Filter tasks..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="filter-search-input"
          />
        </div>

        {(selectedProjectId || statusFilter !== "all" || search) && (
          <button
            type="button"
            className="btn btn-ghost btn-xs text-muted"
            onClick={() => {
              setSelectedProjectId(null);
              setStatusFilter("all");
              setSearch("");
            }}
          >
            Reset Filters
          </button>
        )}
      </div>

      {/* Kanban Board View */}
      {viewMode === "kanban" ? (
        <div className="kanban-board">
          {columns.map((col) => {
            const colTasks = filteredTasks.filter((t) => (t.status || "pending") === col.id);
            const Icon = col.icon;
            return (
              <div key={col.id} className={`kanban-column ${col.colorClass}`}>
                <div className="kanban-column-header">
                  <div className="column-title-wrap">
                    <Icon size={16} />
                    <span className="column-name">{col.title}</span>
                    <span className="column-count">{colTasks.length}</span>
                  </div>
                  <button
                    type="button"
                    className="btn-icon-subtle"
                    title="Add task in this column"
                    onClick={() => {
                      openCreateModal();
                      setFormData((prev) => ({ ...prev, status: col.id }));
                    }}
                  >
                    <Plus size={15} />
                  </button>
                </div>

                <div className="kanban-cards-area">
                  {colTasks.length === 0 ? (
                    <div className="kanban-empty-col">No tasks here</div>
                  ) : (
                    colTasks.map((task) => (
                      <div
                        key={task.id}
                        className="kanban-card"
                        onClick={() => onSelectTask(task)}
                        role="button"
                        tabIndex={0}
                      >
                        <div className="kanban-card-top">
                          <span className="tag-project">{task.project_name || "General"}</span>
                          <button
                            type="button"
                            className="btn-icon-subtle"
                            onClick={(e) => openEditModal(task, e)}
                            title="Edit Task"
                          >
                            <MoreVertical size={14} />
                          </button>
                        </div>

                        <h4 className="kanban-card-title">{task.title}</h4>
                        {task.description && (
                          <p className="kanban-card-desc">{task.description}</p>
                        )}

                        <div className="kanban-card-footer">
                          <div className="flex-center gap-1 text-xs text-muted">
                            <User size={13} />
                            <span>{task.assigned_to_name || "Unassigned"}</span>
                          </div>
                          {task.due_date && (
                            <div className="flex-center gap-1 text-xs text-muted">
                              <Calendar size={13} />
                              <span>{new Date(task.due_date).toLocaleDateString()}</span>
                            </div>
                          )}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* List / Table View */
        <div className="card p-0 overflow-hidden">
          {filteredTasks.length === 0 ? (
            <div className="empty-state-card py-5">
              <CheckSquare size={36} className="text-muted mb-2" />
              <p>No tasks found matching your filters.</p>
            </div>
          ) : (
            <div className="table-responsive">
              <table className="modern-table">
                <thead>
                  <tr>
                    <th>Task Title</th>
                    <th>Project</th>
                    <th>Status</th>
                    <th>Assignee</th>
                    <th>Due Date</th>
                    <th className="text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredTasks.map((task) => (
                    <tr
                      key={task.id}
                      onClick={() => onSelectTask(task)}
                      className="cursor-pointer"
                    >
                      <td className="font-semibold text-primary-hover">
                        {task.title}
                      </td>
                      <td>
                        <span className="tag-project">{task.project_name || "--"}</span>
                      </td>
                      <td onClick={(e) => e.stopPropagation()}>
                        <select
                          value={task.status || "pending"}
                          onChange={(e) => onUpdateTask(task.id, { status: e.target.value })}
                          className={`status-select status-${task.status || "pending"}`}
                        >
                          <option value="pending">Pending</option>
                          <option value="in_progress">In Progress</option>
                          <option value="completed">Completed</option>
                        </select>
                      </td>
                      <td>
                        <div className="flex-center gap-1">
                          <User size={14} className="text-muted" />
                          <span>{task.assigned_to_name || "Unassigned"}</span>
                        </div>
                      </td>
                      <td>
                        {task.due_date ? (
                          <div className="flex-center gap-1 text-muted text-sm">
                            <Calendar size={14} />
                            <span>{new Date(task.due_date).toLocaleDateString()}</span>
                          </div>
                        ) : (
                          <span className="text-muted text-sm">--</span>
                        )}
                      </td>
                      <td className="text-right" onClick={(e) => e.stopPropagation()}>
                        <button
                          type="button"
                          className="btn-icon"
                          onClick={(e) => openEditModal(task, e)}
                          title="Edit Task"
                        >
                          <MoreVertical size={15} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Task Create / Edit Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingTask ? "Edit Task" : "Create New Task"}
        titleId="task-modal-title"
      >
        <form onSubmit={handleSubmit} className="modal-form">
          {error && (
            <div className="alert alert-danger">
              <AlertCircle size={16} />
              <span>{error}</span>
            </div>
          )}

          <div className="form-group">
            <label htmlFor="task_title" className="form-label">
              Task Title <span className="text-danger">*</span>
            </label>
            <input
              id="task_title"
              type="text"
              className="form-input"
              placeholder="e.g. Implement user authentication"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              required
              autoFocus
            />
          </div>

          <div className="form-group">
            <label htmlFor="task_project" className="form-label">
              Project <span className="text-danger">*</span>
            </label>
            <select
              id="task_project"
              className="form-input"
              value={formData.project_id}
              onChange={(e) => setFormData({ ...formData, project_id: e.target.value })}
              required
            >
              <option value="">Select Project</option>
              {projects.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.project_name}
                </option>
              ))}
            </select>
          </div>

          <div className="form-row-2">
            <div className="form-group">
              <label htmlFor="task_assignee" className="form-label">
                Assign To
              </label>
              <select
                id="task_assignee"
                className="form-input"
                value={formData.assigned_to}
                onChange={(e) => setFormData({ ...formData, assigned_to: e.target.value })}
              >
                <option value="">Unassigned</option>
                {users.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.name} ({u.role})
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="task_status" className="form-label">
                Status
              </label>
              <select
                id="task_status"
                className="form-input"
                value={formData.status}
                onChange={(e) => setFormData({ ...formData, status: e.target.value })}
              >
                <option value="pending">Pending</option>
                <option value="in_progress">In Progress</option>
                <option value="completed">Completed</option>
              </select>
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="task_due_date" className="form-label">
              Due Date
            </label>
            <input
              id="task_due_date"
              type="date"
              className="form-input"
              value={formData.due_date}
              onChange={(e) => setFormData({ ...formData, due_date: e.target.value })}
            />
          </div>

          <div className="form-group">
            <label htmlFor="task_description" className="form-label">
              Description
            </label>
            <textarea
              id="task_description"
              rows={3}
              className="form-input"
              placeholder="Detailed instructions or acceptance criteria..."
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            />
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
              {loading ? "Saving..." : editingTask ? "Update Task" : "Create Task"}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
