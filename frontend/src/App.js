import React, { useState, useEffect, useCallback } from "react";
import { AuthProvider, useAuth } from "./context/AuthContext";
import Sidebar from "./components/Sidebar";
import Navbar from "./components/Navbar";
import Dashboard from "./components/Dashboard";
import ProjectsView from "./components/ProjectsView";
import TasksView from "./components/TasksView";
import CalendarView from "./components/CalendarView";
import TeamView from "./components/TeamView";
import TaskDetailModal from "./components/TaskDetailModal";
import AuthModal from "./components/AuthModal";
import Modal from "./components/Modal";
import { projectApi, taskApi, calendarApi } from "./api";
import { AlertCircle, CheckCircle2 } from "lucide-react";

function MainApp() {
  const { user, users } = useAuth();
  const [currentTab, setCurrentTab] = useState("dashboard"); // dashboard, projects, tasks, calendar, team
  const [searchQuery, setSearchQuery] = useState("");

  // Core Data
  const [projects, setProjects] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null);

  // Modals & Selected items
  const [selectedTask, setSelectedTask] = useState(null);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [newTaskModalOpen, setNewTaskModalOpen] = useState(false);
  const [newProjectModalOpen, setNewProjectModalOpen] = useState(false);
  const [selectedProjectId, setSelectedProjectId] = useState(null);

  // Quick New Task Form State
  const [quickTaskData, setQuickTaskData] = useState({
    title: "",
    description: "",
    project_id: "",
    assigned_to: "",
    status: "pending",
    due_date: ""
  });
  const [quickTaskError, setQuickTaskError] = useState("");
  const [quickTaskSaving, setQuickTaskSaving] = useState(false);

  // Quick New Project Form State
  const [quickProjectData, setQuickProjectData] = useState({
    project_name: "",
    description: ""
  });
  const [quickProjectError, setQuickProjectError] = useState("");
  const [quickProjectSaving, setQuickProjectSaving] = useState(false);

  // Toast helper
  const showToast = (message, type = "success") => {
    setToast({ message, type });
    setTimeout(() => {
      setToast(null);
    }, 3500);
  };

  // Load all initial backend data
  const fetchData = useCallback(async () => {
    try {
      const [projData, taskData, eventData] = await Promise.all([
        projectApi.getAll().catch(() => []),
        taskApi.getAll().catch(() => []),
        calendarApi.getAll().catch(() => [])
      ]);
      setProjects(projData || []);
      setTasks(taskData || []);
      setEvents(eventData || []);
    } catch (err) {
      console.error("Error loading application data:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Project Handlers
  const handleCreateProject = async (data) => {
    const res = await projectApi.create(data);
    showToast(res.message || "Project created successfully");
    await fetchData();
  };

  const handleUpdateProject = async (id, data) => {
    const res = await projectApi.update(id, data);
    showToast(res.message || "Project updated successfully");
    await fetchData();
  };

  const handleDeleteProject = async (id) => {
    if (!window.confirm("Are you sure you want to delete this project?")) return;
    const res = await projectApi.delete(id);
    showToast(res.message || "Project deleted successfully");
    await fetchData();
  };

  // Task Handlers
  const handleCreateTask = async (data) => {
    const res = await taskApi.create(data);
    showToast(res.message || "Task created successfully");
    await fetchData();
  };

  const handleUpdateTask = async (id, data) => {
    // If only status changed, keep existing task fields
    const current = tasks.find((t) => t.id === id);
    const payload = {
      title: data.title !== undefined ? data.title : current?.title,
      description: data.description !== undefined ? data.description : current?.description,
      status: data.status !== undefined ? data.status : current?.status,
      assigned_to: data.assigned_to !== undefined ? data.assigned_to : current?.assigned_to,
      due_date: data.due_date !== undefined ? data.due_date : current?.due_date
    };
    const res = await taskApi.update(id, payload);
    showToast(res.message || "Task updated");
    await fetchData();
    // Update selectedTask if currently opened in modal
    if (selectedTask?.id === id) {
      setSelectedTask((prev) => ({ ...prev, ...payload }));
    }
  };

  const handleDeleteTask = async (id) => {
    const res = await taskApi.delete(id);
    showToast(res.message || "Task deleted");
    await fetchData();
    if (selectedTask?.id === id) setSelectedTask(null);
  };

  const handleStatusChange = async (taskId, newStatus) => {
    await handleUpdateTask(taskId, { status: newStatus });
  };

  // Calendar Event Handlers
  const handleCreateEvent = async (data) => {
    const res = await calendarApi.create(data);
    showToast(res.message || "Event scheduled successfully");
    await fetchData();
  };

  const handleDeleteEvent = async (id) => {
    const res = await calendarApi.delete(id);
    showToast(res.message || "Event removed");
    await fetchData();
  };

  // Quick New Task Modal Submit
  const handleQuickTaskSubmit = async (e) => {
    e.preventDefault();
    if (!quickTaskData.title.trim()) {
      setQuickTaskError("Task title is required.");
      return;
    }
    if (!quickTaskData.project_id) {
      setQuickTaskError("Please select a project.");
      return;
    }

    setQuickTaskSaving(true);
    setQuickTaskError("");
    try {
      await handleCreateTask({
        title: quickTaskData.title.trim(),
        description: quickTaskData.description || null,
        project_id: Number(quickTaskData.project_id),
        assigned_to: quickTaskData.assigned_to ? Number(quickTaskData.assigned_to) : null,
        status: quickTaskData.status || "pending",
        due_date: quickTaskData.due_date || null,
        user_id: user?.id || (users[0]?.id || 1),
        created_by: user?.id || (users[0]?.id || 1)
      });
      setNewTaskModalOpen(false);
      setQuickTaskData({
        title: "",
        description: "",
        project_id: "",
        assigned_to: "",
        status: "pending",
        due_date: ""
      });
    } catch (err) {
      setQuickTaskError(err.message || "Failed to create task.");
    } finally {
      setQuickTaskSaving(false);
    }
  };

  // Quick New Project Modal Submit
  const handleQuickProjectSubmit = async (e) => {
    e.preventDefault();
    if (!quickProjectData.project_name.trim()) {
      setQuickProjectError("Project name is required.");
      return;
    }

    setQuickProjectSaving(true);
    setQuickProjectError("");
    try {
      await handleCreateProject({
        project_name: quickProjectData.project_name.trim(),
        description: quickProjectData.description || null,
        user_id: user?.id || (users[0]?.id || 1)
      });
      setNewProjectModalOpen(false);
      setQuickProjectData({ project_name: "", description: "" });
    } catch (err) {
      setQuickProjectError(err.message || "Failed to create project.");
    } finally {
      setQuickProjectSaving(false);
    }
  };

  // Global search filtering
  const visibleTasks = tasks.filter((t) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      t.title?.toLowerCase().includes(q) ||
      t.description?.toLowerCase().includes(q) ||
      t.assigned_to_name?.toLowerCase().includes(q) ||
      t.project_name?.toLowerCase().includes(q)
    );
  });

  const visibleProjects = projects.filter((p) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      p.project_name?.toLowerCase().includes(q) ||
      p.description?.toLowerCase().includes(q) ||
      p.created_by?.toLowerCase().includes(q)
    );
  });

  // Overview stats
  const stats = {
    projectsCount: projects.length,
    tasksCount: tasks.length,
    eventsCount: events.length,
    usersCount: users.length,
    completedTasks: tasks.filter((t) => t.status === "completed").length,
    inProgressTasks: tasks.filter((t) => t.status === "in_progress").length,
    pendingTasks: tasks.filter((t) => t.status === "pending" || !t.status).length
  };

  return (
    <div className="app-layout">
      {/* Toast Notification */}
      {toast && (
        <div className={`toast-notification toast-${toast.type}`}>
          {toast.type === "success" ? (
            <CheckCircle2 size={18} />
          ) : (
            <AlertCircle size={18} />
          )}
          <span>{toast.message}</span>
        </div>
      )}

      {/* Sidebar */}
      <Sidebar
        currentTab={currentTab}
        setCurrentTab={(tab) => {
          setCurrentTab(tab);
          setSearchQuery("");
        }}
        stats={stats}
      />

      {/* Main Content Area */}
      <div className="main-content">
        <Navbar
          onOpenNewTask={() => {
            setQuickTaskData({
              title: "",
              description: "",
              project_id: projects[0]?.id || "",
              assigned_to: "",
              status: "pending",
              due_date: ""
            });
            setQuickTaskError("");
            setNewTaskModalOpen(true);
          }}
          onOpenAuthModal={() => setAuthModalOpen(true)}
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
        />

        <main className="page-body">
          {loading ? (
            <div className="loading-container">
              <div className="spinner" />
              <p>Connecting to backend API...</p>
            </div>
          ) : (
            <>
              {currentTab === "dashboard" && (
                <Dashboard
                  projects={projects}
                  tasks={visibleTasks}
                  events={events}
                  onOpenNewTask={() => setNewTaskModalOpen(true)}
                  onOpenNewProject={() => setNewProjectModalOpen(true)}
                  onOpenNewEvent={() => setCurrentTab("calendar")}
                  onSelectTask={(task) => setSelectedTask(task)}
                  onStatusChange={handleStatusChange}
                  setCurrentTab={setCurrentTab}
                />
              )}

              {currentTab === "projects" && (
                <ProjectsView
                  projects={visibleProjects}
                  tasks={tasks}
                  onCreateProject={handleCreateProject}
                  onUpdateProject={handleUpdateProject}
                  onDeleteProject={handleDeleteProject}
                  onFilterTasksByProject={(projId) => {
                    setSelectedProjectId(projId);
                    setCurrentTab("tasks");
                  }}
                />
              )}

              {currentTab === "tasks" && (
                <TasksView
                  tasks={visibleTasks}
                  projects={projects}
                  onCreateTask={handleCreateTask}
                  onUpdateTask={handleUpdateTask}
                  onDeleteTask={handleDeleteTask}
                  onSelectTask={(task) => setSelectedTask(task)}
                  selectedProjectId={selectedProjectId}
                  setSelectedProjectId={setSelectedProjectId}
                />
              )}

              {currentTab === "calendar" && (
                <CalendarView
                  events={events}
                  tasks={tasks}
                  onCreateEvent={handleCreateEvent}
                  onDeleteEvent={handleDeleteEvent}
                />
              )}

              {currentTab === "team" && <TeamView tasks={tasks} />}
            </>
          )}
        </main>
      </div>

      {/* Task Details Modal (Includes Subtasks Management) */}
      <TaskDetailModal
        task={selectedTask}
        isOpen={Boolean(selectedTask)}
        onClose={() => setSelectedTask(null)}
        onUpdateTask={handleUpdateTask}
        onDeleteTask={handleDeleteTask}
      />

      {/* Quick Add Task Modal */}
      <Modal
        isOpen={newTaskModalOpen}
        onClose={() => setNewTaskModalOpen(false)}
        title="Create New Task"
        titleId="new-task-modal-title"
      >
        <form onSubmit={handleQuickTaskSubmit} className="modal-form">
          {quickTaskError && (
            <div className="alert alert-danger">
              <AlertCircle size={16} />
              <span>{quickTaskError}</span>
            </div>
          )}

          <div className="form-group">
            <label htmlFor="quick_task_title" className="form-label">
              Task Title <span className="text-danger">*</span>
            </label>
            <input
              id="quick_task_title"
              type="text"
              className="form-input"
              placeholder="e.g. Design Landing Page"
              value={quickTaskData.title}
              onChange={(e) =>
                setQuickTaskData({ ...quickTaskData, title: e.target.value })
              }
              required
              autoFocus
            />
          </div>

          <div className="form-group">
            <label htmlFor="quick_task_project" className="form-label">
              Project <span className="text-danger">*</span>
            </label>
            <select
              id="quick_task_project"
              className="form-input"
              value={quickTaskData.project_id}
              onChange={(e) =>
                setQuickTaskData({ ...quickTaskData, project_id: e.target.value })
              }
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
              <label htmlFor="quick_task_assignee" className="form-label">
                Assignee
              </label>
              <select
                id="quick_task_assignee"
                className="form-input"
                value={quickTaskData.assigned_to}
                onChange={(e) =>
                  setQuickTaskData({
                    ...quickTaskData,
                    assigned_to: e.target.value
                  })
                }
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
              <label htmlFor="quick_task_status" className="form-label">
                Status
              </label>
              <select
                id="quick_task_status"
                className="form-input"
                value={quickTaskData.status}
                onChange={(e) =>
                  setQuickTaskData({ ...quickTaskData, status: e.target.value })
                }
              >
                <option value="pending">Pending</option>
                <option value="in_progress">In Progress</option>
                <option value="completed">Completed</option>
              </select>
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="quick_task_due_date" className="form-label">
              Due Date
            </label>
            <input
              id="quick_task_due_date"
              type="date"
              className="form-input"
              value={quickTaskData.due_date}
              onChange={(e) =>
                setQuickTaskData({ ...quickTaskData, due_date: e.target.value })
              }
            />
          </div>

          <div className="form-group">
            <label htmlFor="quick_task_desc" className="form-label">
              Description
            </label>
            <textarea
              id="quick_task_desc"
              rows={3}
              className="form-input"
              placeholder="Task details and acceptance requirements..."
              value={quickTaskData.description}
              onChange={(e) =>
                setQuickTaskData({
                  ...quickTaskData,
                  description: e.target.value
                })
              }
            />
          </div>

          <div className="modal-form-actions">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => setNewTaskModalOpen(false)}
              disabled={quickTaskSaving}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={quickTaskSaving}
            >
              {quickTaskSaving ? "Creating..." : "Create Task"}
            </button>
          </div>
        </form>
      </Modal>

      {/* Quick Add Project Modal */}
      <Modal
        isOpen={newProjectModalOpen}
        onClose={() => setNewProjectModalOpen(false)}
        title="Create New Project"
        titleId="new-project-modal-title"
      >
        <form onSubmit={handleQuickProjectSubmit} className="modal-form">
          {quickProjectError && (
            <div className="alert alert-danger">
              <AlertCircle size={16} />
              <span>{quickProjectError}</span>
            </div>
          )}

          <div className="form-group">
            <label htmlFor="quick_project_name" className="form-label">
              Project Name <span className="text-danger">*</span>
            </label>
            <input
              id="quick_project_name"
              type="text"
              className="form-input"
              placeholder="e.g. Mobile App MVP"
              value={quickProjectData.project_name}
              onChange={(e) =>
                setQuickProjectData({
                  ...quickProjectData,
                  project_name: e.target.value
                })
              }
              required
              autoFocus
            />
          </div>

          <div className="form-group">
            <label htmlFor="quick_project_desc" className="form-label">
              Description
            </label>
            <textarea
              id="quick_project_desc"
              rows={3}
              className="form-input"
              placeholder="Project scope and goals..."
              value={quickProjectData.description}
              onChange={(e) =>
                setQuickProjectData({
                  ...quickProjectData,
                  description: e.target.value
                })
              }
            />
          </div>

          <div className="modal-form-actions">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => setNewProjectModalOpen(false)}
              disabled={quickProjectSaving}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={quickProjectSaving}
            >
              {quickProjectSaving ? "Creating..." : "Create Project"}
            </button>
          </div>
        </form>
      </Modal>

      {/* User Auth & Profile Modal */}
      <AuthModal
        isOpen={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
      />
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <MainApp />
    </AuthProvider>
  );
}
