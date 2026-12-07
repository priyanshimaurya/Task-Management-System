const db = require("../config/db");

// Create Calendar Event
const createEvent = async (req, res) => {
    try {
        if (!req.body) {
            return res.status(400).json({
                message: "Request body is missing. Ensure you send JSON data with 'Content-Type: application/json' header."
            });
        }

        const {
            title,
            description,
            event_type,
            task_id,
            subtask_id,
            user_id,
            start_date,
            end_date
        } = req.body;

        if (!title || !user_id || !start_date) {
            return res.status(400).json({
                message: "Title, user_id and start_date are required"
            });
        }

        // Check user exists
        const [users] = await db.execute(
            "SELECT id FROM users WHERE id = ?",
            [user_id]
        );

        if (users.length === 0) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        const [result] = await db.execute(
            `INSERT INTO calendar
            (title, description, event_type, task_id, subtask_id, user_id, start_date, end_date)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
            [
                title,
                description || null,
                event_type || "reminder",
                task_id || null,
                subtask_id || null,
                user_id,
                start_date,
                end_date || null
            ]
        );

        res.status(201).json({
            message: "Calendar event created successfully",
            event_id: result.insertId
        });

    } catch (error) {
        console.log("Create Event Error:", error);
        res.status(500).json({
            message: "Server error"
        });
    }
};

// Get All Calendar Events
const getEvents = async (req, res) => {
    try {
        const [events] = await db.execute(`
            SELECT calendar.*, 
                   users.name AS user_name,
                   tasks.title AS task_title,
                   subtasks.title AS subtask_title
            FROM calendar
            LEFT JOIN users ON calendar.user_id = users.id
            LEFT JOIN tasks ON calendar.task_id = tasks.id
            LEFT JOIN subtasks ON calendar.subtask_id = subtasks.id
            ORDER BY calendar.start_date ASC
        `);

        res.status(200).json(events);
    } catch (error) {
        console.log("Get Events Error:", error);
        res.status(500).json({
            message: "Server error"
        });
    }
};

// Delete Calendar Event
const deleteEvent = async (req, res) => {
    try {
        const { id } = req.params;
        const [events] = await db.execute("SELECT id FROM calendar WHERE id = ?", [id]);
        if (events.length === 0) {
            return res.status(404).json({ message: "Event not found" });
        }

        await db.execute("DELETE FROM calendar WHERE id = ?", [id]);
        res.status(200).json({ message: "Calendar event deleted successfully" });
    } catch (error) {
        console.log("Delete Event Error:", error);
        res.status(500).json({
            message: "Server error"
        });
    }
};

module.exports = { createEvent, getEvents, deleteEvent };