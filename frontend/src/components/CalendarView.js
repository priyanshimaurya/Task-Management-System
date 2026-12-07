import React, { useState } from "react";
import {
  Calendar as CalendarIcon,
  Plus,
  ChevronLeft,
  ChevronRight,
  Clock,
  User,
  Trash2,
  CheckSquare,
  AlertCircle
} from "lucide-react";
import Modal from "./Modal";
import { useAuth } from "../context/AuthContext";

export default function CalendarView({
  events,
  tasks,
  onCreateEvent,
  onDeleteEvent
}) {
  const { user, users } = useAuth();
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [modalOpen, setModalOpen] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    event_type: "reminder",
    task_id: "",
    user_id: user?.id || 1,
    start_date: "",
    end_date: ""
  });

  const openCreateModal = (presetDate) => {
    const dateStr = presetDate
      ? `${presetDate.toISOString().split("T")[0]}T09:00`
      : `${new Date().toISOString().split("T")[0]}T09:00`;

    setFormData({
      title: "",
      description: "",
      event_type: "reminder",
      task_id: "",
      user_id: user?.id || (users[0]?.id || 1),
      start_date: dateStr,
      end_date: ""
    });
    setError("");
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.title.trim()) {
      setError("Title is required.");
      return;
    }
    if (!formData.start_date) {
      setError("Start date is required.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      // Format start_date and end_date for MySQL datetime: 'YYYY-MM-DD HH:MM:SS'
      const formatToSqlDateTime = (val) => {
        if (!val) return null;
        return val.replace("T", " ") + (val.length === 16 ? ":00" : "");
      };

      await onCreateEvent({
        title: formData.title,
        description: formData.description || null,
        event_type: formData.event_type || "reminder",
        task_id: formData.task_id ? Number(formData.task_id) : null,
        subtask_id: null,
        user_id: Number(formData.user_id),
        start_date: formatToSqlDateTime(formData.start_date),
        end_date: formatToSqlDateTime(formData.end_date)
      });
      setModalOpen(false);
    } catch (err) {
      setError(err.message || "Failed to create event.");
    } finally {
      setLoading(false);
    }
  };

  // Calendar generation helpers
  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const firstDayOfMonth = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const prevMonth = () => setCurrentDate(new Date(year, month - 1, 1));
  const nextMonth = () => setCurrentDate(new Date(year, month + 1, 1));
  const goToToday = () => {
    const today = new Date();
    setCurrentDate(today);
    setSelectedDate(today);
  };

  // Map events to date keys (YYYY-MM-DD)
  const eventsByDate = {};
  events.forEach((ev) => {
    if (ev.start_date) {
      const dKey = new Date(ev.start_date).toISOString().split("T")[0];
      if (!eventsByDate[dKey]) eventsByDate[dKey] = [];
      eventsByDate[dKey].push(ev);
    }
  });

  const selectedDateKey = selectedDate.toISOString().split("T")[0];
  const selectedDayEvents = eventsByDate[selectedDateKey] || [];

  const monthNames = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ];
  const dayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

  return (
    <div className="view-container">
      <div className="view-header">
        <div>
          <h1 className="view-title">Calendar & Schedules</h1>
          <p className="view-description">
            Plan milestones, team syncs, and project due dates.
          </p>
        </div>
        <div className="view-actions">
          <button
            type="button"
            className="btn btn-secondary"
            onClick={goToToday}
          >
            Today
          </button>
          <button
            type="button"
            className="btn btn-primary flex-center"
            onClick={() => openCreateModal(selectedDate)}
          >
            <Plus size={16} />
            <span>Add Event</span>
          </button>
        </div>
      </div>

      <div className="calendar-layout">
        {/* Left Side: Calendar Grid */}
        <div className="calendar-main card">
          <div className="calendar-controls">
            <h2 className="calendar-month-heading">
              {monthNames[month]} {year}
            </h2>
            <div className="calendar-nav-buttons">
              <button
                type="button"
                className="btn-icon"
                onClick={prevMonth}
                aria-label="Previous month"
              >
                <ChevronLeft size={18} />
              </button>
              <button
                type="button"
                className="btn-icon"
                onClick={nextMonth}
                aria-label="Next month"
              >
                <ChevronRight size={18} />
              </button>
            </div>
          </div>

          <div className="calendar-weekdays-row">
            {dayNames.map((d) => (
              <div key={d} className="calendar-weekday">
                {d}
              </div>
            ))}
          </div>

          <div className="calendar-days-grid">
            {/* Blank cells for offset before 1st of month */}
            {Array.from({ length: firstDayOfMonth }).map((_, i) => (
              <div key={`empty-${i}`} className="calendar-day-cell empty" />
            ))}

            {/* Days of month */}
            {Array.from({ length: daysInMonth }).map((_, i) => {
              const dayNum = i + 1;
              const cellDate = new Date(year, month, dayNum);
              const dKey = cellDate.toISOString().split("T")[0];
              const dayEvents = eventsByDate[dKey] || [];
              const isSelected = dKey === selectedDateKey;
              const isToday =
                new Date().toISOString().split("T")[0] === dKey;

              return (
                <div
                  key={dayNum}
                  className={`calendar-day-cell ${isSelected ? "selected" : ""} ${isToday ? "today" : ""}`}
                  onClick={() => setSelectedDate(cellDate)}
                  role="button"
                  tabIndex={0}
                >
                  <div className="day-number-row">
                    <span className="day-number">{dayNum}</span>
                    {dayEvents.length > 0 && (
                      <span className="day-events-pill">{dayEvents.length}</span>
                    )}
                  </div>
                  <div className="day-events-preview">
                    {dayEvents.slice(0, 2).map((ev) => (
                      <div
                        key={ev.id}
                        className={`calendar-event-chip type-${ev.event_type || "reminder"}`}
                        title={ev.title}
                      >
                        {ev.title}
                      </div>
                    ))}
                    {dayEvents.length > 2 && (
                      <span className="more-events-text">
                        +{dayEvents.length - 2} more
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Side: Selected Day Agenda */}
        <div className="calendar-agenda-panel card">
          <div className="agenda-header">
            <div>
              <h3 className="agenda-title">
                {selectedDate.toLocaleDateString(undefined, {
                  weekday: "short",
                  month: "short",
                  day: "numeric",
                  year: "numeric"
                })}
              </h3>
              <span className="agenda-subtitle">
                {selectedDayEvents.length} scheduled event(s)
              </span>
            </div>
            <button
              type="button"
              className="btn btn-secondary btn-xs flex-center"
              onClick={() => openCreateModal(selectedDate)}
            >
              <Plus size={14} />
              <span>Add</span>
            </button>
          </div>

          <div className="agenda-list">
            {selectedDayEvents.length === 0 ? (
              <div className="empty-state-card small py-4">
                <CalendarIcon size={28} className="text-muted mb-2" />
                <p className="text-sm">No events on this day.</p>
                <button
                  type="button"
                  className="btn btn-primary btn-xs mt-2"
                  onClick={() => openCreateModal(selectedDate)}
                >
                  Schedule Event
                </button>
              </div>
            ) : (
              selectedDayEvents.map((ev) => (
                <div key={ev.id} className="agenda-event-card">
                  <div className="agenda-event-top">
                    <span className={`event-type-pill type-${ev.event_type || "reminder"}`}>
                      {ev.event_type || "Event"}
                    </span>
                    <button
                      type="button"
                      className="btn-icon-subtle text-danger"
                      onClick={() => onDeleteEvent(ev.id)}
                      title="Delete event"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                  <h4 className="agenda-event-title">{ev.title}</h4>
                  {ev.description && (
                    <p className="agenda-event-desc">{ev.description}</p>
                  )}
                  <div className="agenda-event-meta">
                    {ev.start_date && (
                      <div className="flex-center gap-1 text-xs text-muted">
                        <Clock size={13} />
                        <span>
                          {new Date(ev.start_date).toLocaleTimeString([], {
                            hour: "2-digit",
                            minute: "2-digit"
                          })}
                        </span>
                      </div>
                    )}
                    {ev.user_name && (
                      <div className="flex-center gap-1 text-xs text-muted">
                        <User size={13} />
                        <span>{ev.user_name}</span>
                      </div>
                    )}
                    {ev.task_title && (
                      <div className="flex-center gap-1 text-xs text-muted">
                        <CheckSquare size={13} />
                        <span>Task: {ev.task_title}</span>
                      </div>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* New Event Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Schedule Calendar Event"
        titleId="calendar-modal-title"
      >
        <form onSubmit={handleSubmit} className="modal-form">
          {error && (
            <div className="alert alert-danger">
              <AlertCircle size={16} />
              <span>{error}</span>
            </div>
          )}

          <div className="form-group">
            <label htmlFor="event_title" className="form-label">
              Event Title <span className="text-danger">*</span>
            </label>
            <input
              id="event_title"
              type="text"
              className="form-input"
              placeholder="e.g. Sprint Demo with Client"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              required
              autoFocus
            />
          </div>

          <div className="form-row-2">
            <div className="form-group">
              <label htmlFor="event_type" className="form-label">
                Event Type
              </label>
              <select
                id="event_type"
                className="form-input"
                value={formData.event_type}
                onChange={(e) => setFormData({ ...formData, event_type: e.target.value })}
              >
                <option value="meeting">Meeting</option>
                <option value="task">Task Milestone</option>
                <option value="reminder">Reminder</option>
                <option value="subtask">Subtask Sync</option>
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="event_user" className="form-label">
                Assigned Member <span className="text-danger">*</span>
              </label>
              <select
                id="event_user"
                className="form-input"
                value={formData.user_id}
                onChange={(e) => setFormData({ ...formData, user_id: Number(e.target.value) })}
                required
              >
                {users.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.name} ({u.role})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="form-row-2">
            <div className="form-group">
              <label htmlFor="event_start_date" className="form-label">
                Start Date & Time <span className="text-danger">*</span>
              </label>
              <input
                id="event_start_date"
                type="datetime-local"
                className="form-input"
                value={formData.start_date}
                onChange={(e) => setFormData({ ...formData, start_date: e.target.value })}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="event_end_date" className="form-label">
                End Date & Time
              </label>
              <input
                id="event_end_date"
                type="datetime-local"
                className="form-input"
                value={formData.end_date}
                onChange={(e) => setFormData({ ...formData, end_date: e.target.value })}
              />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="event_task" className="form-label">
              Link to Task (Optional)
            </label>
            <select
              id="event_task"
              className="form-input"
              value={formData.task_id}
              onChange={(e) => setFormData({ ...formData, task_id: e.target.value })}
            >
              <option value="">None (Independent Event)</option>
              {tasks.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.title} ({t.project_name || "General"})
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="event_desc" className="form-label">
              Description / Agenda
            </label>
            <textarea
              id="event_desc"
              rows={3}
              className="form-input"
              placeholder="Meeting agenda, links or notes..."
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
              {loading ? "Scheduling..." : "Schedule Event"}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
