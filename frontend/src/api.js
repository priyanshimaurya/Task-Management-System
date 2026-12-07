const API_BASE_URL = process.env.REACT_APP_API_URL || "http://localhost:5000/api";

const request = async (endpoint, options = {}) => {
  const token = localStorage.getItem("task_auth_token");
  const headers = {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {})
  };

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers
  });

  const contentType = response.headers.get("content-type");
  let data = null;
  if (contentType && contentType.includes("application/json")) {
    data = await response.json();
  } else {
    data = await response.text();
  }

  if (!response.ok) {
    const errorMsg = data?.message || data || `Request failed with status ${response.status}`;
    throw new Error(errorMsg);
  }

  return data;
};

// Auth API
export const authApi = {
  login: (credentials) => request("/auth/login", { method: "POST", body: JSON.stringify(credentials) }),
  register: (userData) => request("/auth/register", { method: "POST", body: JSON.stringify(userData) }),
  getUsers: () => request("/auth/users", { method: "GET" })
};

// Projects API
export const projectApi = {
  getAll: () => request("/projects", { method: "GET" }),
  getById: (id) => request(`/projects/${id}`, { method: "GET" }),
  create: (data) => request("/projects", { method: "POST", body: JSON.stringify(data) }),
  update: (id, data) => request(`/projects/${id}`, { method: "PUT", body: JSON.stringify(data) }),
  delete: (id) => request(`/projects/${id}`, { method: "DELETE" })
};

// Tasks API
export const taskApi = {
  getAll: () => request("/tasks", { method: "GET" }),
  getById: (id) => request(`/tasks/${id}`, { method: "GET" }),
  create: (data) => request("/tasks", { method: "POST", body: JSON.stringify(data) }),
  update: (id, data) => request(`/tasks/${id}`, { method: "PUT", body: JSON.stringify(data) }),
  delete: (id) => request(`/tasks/${id}`, { method: "DELETE" })
};

// Subtasks API
export const subtaskApi = {
  getByTask: (taskId) => request(`/subtasks/task/${taskId}`, { method: "GET" }),
  getById: (id) => request(`/subtasks/${id}`, { method: "GET" }),
  create: (taskId, data) => request(`/subtasks/task/${taskId}`, { method: "POST", body: JSON.stringify(data) }),
  update: (id, data) => request(`/subtasks/${id}`, { method: "PUT", body: JSON.stringify(data) }),
  delete: (id) => request(`/subtasks/${id}`, { method: "DELETE" })
};

// Calendar API
export const calendarApi = {
  getAll: () => request("/calendar", { method: "GET" }),
  create: (data) => request("/calendar", { method: "POST", body: JSON.stringify(data) }),
  delete: (id) => request(`/calendar/${id}`, { method: "DELETE" })
};
