import React, { useState, useEffect, useCallback } from "react";
import {
  CheckCircle2,
  Circle,
  Plus,
  Trash2,
  Calendar,
  User,
  FolderKanban,
  AlertCircle,
  ListTodo
} from "lucide-react";
import Modal from "./Modal";
import { subtaskApi } from "../api";
import { useAuth } from "../context/AuthContext";

export default function TaskDetailModal({
  task,
  isOpen,
  onClose,
  onUpdateTask,
  onDeleteTask
}) {
  const { users } = useAuth();
  const [subtasks, setSubtasks] = useState([]);
  const [loadingSubtasks, setLoadingSubtasks] = useState(false);
  const [newSubtaskTitle, setNewSubtaskTitle] = useState("");
  const [newSubtaskPriority, setNewSubtaskPriority] = useState("medium");
  const [newSubtaskAssignee, setNewSubtaskAssignee] = useState("");
  const [newSubtaskDue, setNewSubtaskDue] = useState("");
  const [showAddSubtask, setShowAddSubtask] = useState(false);
  const [subtaskError, setSubtaskError] = useState("");

  const loadSubtasks = useCallback(async () => {
    if (!task?.id) return;
    setLoadingSubtasks(true);
    try {
      const res = await subtaskApi.getByTask(task.id);
      setSubtasks(res.subtasks || []);
    } catch (err) {
      console.warn("Error fetching subtasks:", err.message);
    } finally {
      setLoadingSubtasks(false);
    }
  }, [task?.id]);

  useEffect(() => {
    if (isOpen && task?.id) {
      loadSubtasks();
      setShowAddSubtask(false);
      setSubtaskError("");
    }
  }, [isOpen, task?.id, loadSubtasks]);

  const handleAddSubtask = async (e) => {
    e.preventDefault();
    if (!newSubtaskTitle.trim()) {
      setSubtaskError("Subtask title is required");
      return;
    }

    try {
      await subtaskApi.create(task.id, {
        title: newSubtaskTitle.trim(),
        priority: newSubtaskPriority,
        status: "pending",
        due_date: newSubtaskDue || null,
        assigned_to: newSubtaskAssignee ? Number(newSubtaskAssignee) : null
      });
      setNewSubtaskTitle("");
      setNewSubtaskDue("");
      setShowAddSubtask(false);
      setSubtaskError("");
      loadSubtasks();
    } catch (err) {
      setSubtaskError(err.message || "Failed to add subtask");
    }
  };

  const handleToggleSubtask = async (subtask) => {
    const newStatus = subtask.status === "completed" ? "pending" : "completed";
    try {
      await subtaskApi.update(subtask.id, {
        title: subtask.title,
        description: subtask.description,
        status: newStatus,
        priority: subtask.priority || "medium",
        due_date: subtask.due_date,
        assigned_to: subtask.assigned_to
      });
      loadSubtasks();
    } catch (err) {
      console.error("Failed to toggle subtask:", err);
    }
  };

  const handleDeleteSubtask = async (id) => {
    try {
      await subtaskApi.delete(id);
      loadSubtasks();
    } catch (err) {
      console.error("Failed to delete subtask:", err);
    }
  };

  if (!task) return null;

  const completedSubtasks = subtasks.filter((s) => s.status === "completed").length;
  const subtasksPercent =
    subtasks.length > 0
      ? Math.round((completedSubtasks / subtasks.length) * 100)
      : 0;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={task.title}
      titleId="task-detail-title"
      maxWidth="680px"
    >
      <div className="task-detail-container">
        {/* Task Metadata Grid */}
        <div className="task-detail-meta-grid">
          <div className="task-detail-meta-item">
            <span className="meta-label">Status</span>
            <select
              value={task.status || "pending"}
              onChange={(e) => onUpdateTask(task.id, { status: e.target.value })}
              className={`status-select status-${task.status || "pending"}`}
            >
              <option value="pending">Pending</option>
              <option value="in_progress">In Progress</option>
              <option value="completed">Completed</option>
            </select>
          </div>

          <div className="task-detail-meta-item">
            <span className="meta-label">Project</span>
            <div className="flex-center gap-1 font-semibold">
              <FolderKanban size={15} className="text-primary" />
              <span>{task.project_name || "Unassigned"}</span>
            </div>
          </div>

          <div className="task-detail-meta-item">
            <span className="meta-label">Assigned To</span>
            <div className="flex-center gap-1">
              <User size={15} className="text-muted" />
              <span>{task.assigned_to_name || "Unassigned"}</span>
            </div>
          </div>

          <div className="task-detail-meta-item">
            <span className="meta-label">Due Date</span>
            <div className="flex-center gap-1">
              <Calendar size={15} className="text-muted" />
              <span>
                {task.due_date
                  ? new Date(task.due_date).toLocaleDateString()
                  : "No deadline"}
              </span>
            </div>
          </div>
        </div>

        {/* Description */}
        <div className="task-detail-desc-block">
          <h4 className="detail-section-title">Description</h4>
          <p className="task-desc-text">
            {task.description || "No description provided."}
          </p>
        </div>

        {/* Subtasks Section */}
        <div className="subtasks-section">
          <div className="subtasks-header">
            <div className="flex-center gap-2">
              <ListTodo size={18} className="text-primary" />
              <h4 className="detail-section-title mb-0">Subtasks</h4>
              <span className="badge badge-neutral">
                {completedSubtasks}/{subtasks.length}
              </span>
            </div>
            {!showAddSubtask && (
              <button
                type="button"
                className="btn btn-secondary btn-xs flex-center"
                onClick={() => setShowAddSubtask(true)}
              >
                <Plus size={14} />
                <span>Add Subtask</span>
              </button>
            )}
          </div>

          {/* Subtasks progress bar */}
          {subtasks.length > 0 && (
            <div className="progress-bar-container small mb-3">
              <div
                className="progress-bar-fill"
                style={{ width: `${subtasksPercent}%` }}
              />
            </div>
          )}

          {/* Inline Add Subtask Form */}
          {showAddSubtask && (
            <form onSubmit={handleAddSubtask} className="subtask-add-form mb-3">
              {subtaskError && (
                <div className="alert alert-danger p-2 text-xs mb-2">
                  <AlertCircle size={14} />
                  <span>{subtaskError}</span>
                </div>
              )}
              <input
                type="text"
                className="form-input form-input-sm"
                placeholder="Subtask title..."
                value={newSubtaskTitle}
                onChange={(e) => setNewSubtaskTitle(e.target.value)}
                autoFocus
                required
              />
              <div className="subtask-add-row mt-2">
                <select
                  className="form-input form-input-xs"
                  value={newSubtaskPriority}
                  onChange={(e) => setNewSubtaskPriority(e.target.value)}
                >
                  <option value="low">Low Priority</option>
                  <option value="medium">Medium Priority</option>
                  <option value="high">High Priority</option>
                </select>

                <select
                  className="form-input form-input-xs"
                  value={newSubtaskAssignee}
                  onChange={(e) => setNewSubtaskAssignee(e.target.value)}
                >
                  <option value="">Assign Member (Optional)</option>
                  {users.map((u) => (
                    <option key={u.id} value={u.id}>
                      {u.name}
                    </option>
                  ))}
                </select>

                <input
                  type="date"
                  className="form-input form-input-xs"
                  value={newSubtaskDue}
                  onChange={(e) => setNewSubtaskDue(e.target.value)}
                  title="Due Date"
                />

                <div className="flex-center gap-1 ml-auto">
                  <button
                    type="button"
                    className="btn btn-ghost btn-xs"
                    onClick={() => setShowAddSubtask(false)}
                  >
                    Cancel
                  </button>
                  <button type="submit" className="btn btn-primary btn-xs">
                    Save
                  </button>
                </div>
              </div>
            </form>
          )}

          {/* Subtask list */}
          {loadingSubtasks ? (
            <p className="text-muted text-sm py-2">Loading subtasks...</p>
          ) : subtasks.length === 0 ? (
            <div className="empty-subtasks-card">
              <p className="text-muted text-sm">No subtasks yet. Break this task into smaller steps.</p>
            </div>
          ) : (
            <div className="subtask-list">
              {subtasks.map((st) => {
                const isDone = st.status === "completed";
                return (
                  <div
                    key={st.id}
                    className={`subtask-item ${isDone ? "subtask-done" : ""}`}
                  >
                    <button
                      type="button"
                      className="subtask-checkbox-btn"
                      onClick={() => handleToggleSubtask(st)}
                      aria-label={isDone ? "Mark as pending" : "Mark as completed"}
                    >
                      {isDone ? (
                        <CheckCircle2 size={18} className="text-success" />
                      ) : (
                        <Circle size={18} className="text-muted" />
                      )}
                    </button>

                    <div className="subtask-title-area">
                      <span className={`subtask-title ${isDone ? "line-through text-muted" : ""}`}>
                        {st.title}
                      </span>
                      <div className="subtask-badges">
                        <span className={`priority-pill priority-${st.priority || "medium"}`}>
                          {st.priority || "medium"}
                        </span>
                        {st.assigned_to_name && (
                          <span className="subtask-meta-assignee">
                            @{st.assigned_to_name}
                          </span>
                        )}
                        {st.due_date && (
                          <span className="subtask-meta-date">
                            {new Date(st.due_date).toLocaleDateString()}
                          </span>
                        )}
                      </div>
                    </div>

                    <button
                      type="button"
                      className="btn-icon text-muted hover-danger"
                      onClick={() => handleDeleteSubtask(st.id)}
                      title="Delete Subtask"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Task Actions Footer */}
        <div className="task-detail-footer">
          <button
            type="button"
            className="btn btn-danger btn-sm flex-center"
            onClick={() => {
              if (window.confirm("Are you sure you want to delete this task?")) {
                onDeleteTask(task.id);
                onClose();
              }
            }}
          >
            <Trash2 size={14} />
            <span>Delete Task</span>
          </button>
          <button type="button" className="btn btn-secondary btn-sm" onClick={onClose}>
            Close
          </button>
        </div>
      </div>
    </Modal>
  );
}
