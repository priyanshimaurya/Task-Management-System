import React, { useState } from "react";
import {
  FolderKanban,
  Plus,
  Edit2,
  Trash2,
  User,
  Calendar,
  CheckSquare,
  AlertCircle
} from "lucide-react";
import Modal from "./Modal";
import { useAuth } from "../context/AuthContext";

export default function ProjectsView({
  projects,
  tasks,
  onCreateProject,
  onUpdateProject,
  onDeleteProject,
  onFilterTasksByProject
}) {
  const { user, users } = useAuth();
  const [modalOpen, setModalOpen] = useState(false);
  const [editingProject, setEditingProject] = useState(null);
  const [formData, setFormData] = useState({
    project_name: "",
    description: "",
    user_id: user?.id || 1
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const openCreateModal = () => {
    setEditingProject(null);
    setFormData({
      project_name: "",
      description: "",
      user_id: user?.id || (users[0]?.id || 1)
    });
    setError("");
    setModalOpen(true);
  };

  const openEditModal = (project) => {
    setEditingProject(project);
    setFormData({
      project_name: project.project_name,
      description: project.description || "",
      user_id: project.user_id
    });
    setError("");
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.project_name.trim()) {
      setError("Project name is required.");
      return;
    }

    setLoading(true);
    setError("");
    try {
      if (editingProject) {
        await onUpdateProject(editingProject.id, {
          project_name: formData.project_name,
          description: formData.description
        });
      } else {
        await onCreateProject({
          project_name: formData.project_name,
          description: formData.description,
          user_id: formData.user_id
        });
      }
      setModalOpen(false);
    } catch (err) {
      setError(err.message || "Failed to save project.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="view-container">
      <div className="view-header">
        <div>
          <h1 className="view-title">Projects</h1>
          <p className="view-description">
            Organize tasks into structured projects and track team progress.
          </p>
        </div>
        <button
          type="button"
          className="btn btn-primary flex-center"
          onClick={openCreateModal}
        >
          <Plus size={16} />
          <span>New Project</span>
        </button>
      </div>

      {projects.length === 0 ? (
        <div className="empty-state-card large">
          <FolderKanban size={48} className="text-muted mb-3" />
          <h3>No projects yet</h3>
          <p>Create your first project to start organizing tasks and assignments.</p>
          <button
            type="button"
            className="btn btn-primary mt-3"
            onClick={openCreateModal}
          >
            <Plus size={16} />
            <span>Create Project</span>
          </button>
        </div>
      ) : (
        <div className="projects-grid">
          {projects.map((project) => {
            const projectTasks = tasks.filter(
              (t) => t.project_id === project.id || t.project_name === project.project_name
            );
            const completed = projectTasks.filter((t) => t.status === "completed").length;
            const progress =
              projectTasks.length > 0
                ? Math.round((completed / projectTasks.length) * 100)
                : 0;

            return (
              <div key={project.id} className="project-card">
                <div className="project-card-header">
                  <div className="project-avatar-icon">
                    <FolderKanban size={20} />
                  </div>
                  <div className="project-card-actions">
                    <button
                      type="button"
                      className="btn-icon"
                      title="Edit Project"
                      onClick={() => openEditModal(project)}
                    >
                      <Edit2 size={15} />
                    </button>
                    <button
                      type="button"
                      className="btn-icon text-danger"
                      title="Delete Project"
                      onClick={() => onDeleteProject(project.id)}
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>

                <h3 className="project-title">{project.project_name}</h3>
                <p className="project-desc">
                  {project.description || "No description provided for this project."}
                </p>

                {/* Progress bar */}
                <div className="project-progress-section">
                  <div className="project-progress-header">
                    <span>Progress</span>
                    <span className="font-semibold">{progress}%</span>
                  </div>
                  <div className="progress-bar-container small">
                    <div
                      className="progress-bar-fill"
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                </div>

                <div className="project-footer">
                  <div className="project-meta-item">
                    <User size={14} className="text-muted" />
                    <span>{project.created_by || "Team Member"}</span>
                  </div>
                  <div className="project-meta-item">
                    <CheckSquare size={14} className="text-muted" />
                    <span>{projectTasks.length} Tasks</span>
                  </div>
                  {project.created_at && (
                    <div className="project-meta-item">
                      <Calendar size={14} className="text-muted" />
                      <span>{new Date(project.created_at).toLocaleDateString()}</span>
                    </div>
                  )}
                </div>

                <button
                  type="button"
                  className="btn btn-secondary btn-block mt-3 btn-sm"
                  onClick={() => onFilterTasksByProject(project.id)}
                >
                  View Tasks ({projectTasks.length})
                </button>
              </div>
            );
          })}
        </div>
      )}

      {/* Project Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingProject ? "Edit Project" : "Create New Project"}
        titleId="project-modal-title"
      >
        <form onSubmit={handleSubmit} className="modal-form">
          {error && (
            <div className="alert alert-danger">
              <AlertCircle size={16} />
              <span>{error}</span>
            </div>
          )}

          <div className="form-group">
            <label htmlFor="project_name" className="form-label">
              Project Name <span className="text-danger">*</span>
            </label>
            <input
              id="project_name"
              type="text"
              className="form-input"
              placeholder="e.g. Website Redesign"
              value={formData.project_name}
              onChange={(e) =>
                setFormData({ ...formData, project_name: e.target.value })
              }
              required
              autoFocus
            />
          </div>

          <div className="form-group">
            <label htmlFor="project_desc" className="form-label">
              Description
            </label>
            <textarea
              id="project_desc"
              rows={3}
              className="form-input"
              placeholder="Brief details about project scope and goals..."
              value={formData.description}
              onChange={(e) =>
                setFormData({ ...formData, description: e.target.value })
              }
            />
          </div>

          {!editingProject && (
            <div className="form-group">
              <label htmlFor="project_user" className="form-label">
                Project Owner / Creator <span className="text-danger">*</span>
              </label>
              <select
                id="project_user"
                className="form-input"
                value={formData.user_id}
                onChange={(e) =>
                  setFormData({ ...formData, user_id: Number(e.target.value) })
                }
              >
                {users.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.name} ({u.role})
                  </option>
                ))}
              </select>
            </div>
          )}

          <div className="modal-form-actions">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => setModalOpen(false)}
              disabled={loading}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={loading}
            >
              {loading ? "Saving..." : editingProject ? "Update Project" : "Create Project"}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
