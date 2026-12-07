const db = require("../config/db");

const createSubtask = async (req, res) => {
    try {
        const { taskId } = req.params;
        const { title,description,status,priority,due_date,assigned_to
        } = req.body;

        if (!title) {
            return res.status(400).json({
                message: "Subtask title is required"
            });
        }
        const [tasks] = await db.execute(
            "SELECT id FROM tasks WHERE id = ?",
            [taskId]
        );

        if (tasks.length === 0) {
            return res.status(404).json({
                message: "Task not found"
            });
        }

        const [result] = await db.execute(
            `INSERT INTO subtasks
            (task_id, title, description, status, priority, due_date, assigned_to)
            VALUES (?, ?, ?, ?, ?, ?, ?)`,
            [
                taskId,
                title,
                description || null,
                status || "pending",
                priority || "medium",
                due_date || null,
                assigned_to || null
            ]
        );

        res.status(201).json({
            message: "Subtask created successfully",
            subtask_id: result.insertId
        });

    } catch (error) {
        console.log("Create Subtask Error:", error);
        res.status(500).json({
            message: "Server error"
        });
    }
};
const getSubtasks = async (req, res) => {
    try {
        const { taskId } = req.params;
        const [tasks] = await db.execute(
            "SELECT id FROM tasks WHERE id = ?", [taskId]
        );

        if (tasks.length === 0) {
            return res.status(404).json({
                message: "Task not found"
            });
        }

        const [subtasks] = await db.execute(
            `SELECT 
                subtasks.*,
                users.name AS assigned_to_name
             FROM subtasks
             LEFT JOIN users
             ON subtasks.assigned_to = users.id
             WHERE subtasks.task_id = ?
             ORDER BY subtasks.id DESC`,
            [taskId]
        );

        res.status(200).json({
            message: "Subtasks fetched successfully",
            subtasks
        });

    } catch (error) {
        console.log("Get Subtasks Error:", error);

        res.status(500).json({
            message: "Server error"
        });
    }
};
const getSubtaskById = async (req, res) => {
    try {
        const { id } = req.params;

        const [subtasks] = await db.execute(
            `SELECT 
                subtasks.*,
                users.name AS assigned_to_name
             FROM subtasks
             LEFT JOIN users
             ON subtasks.assigned_to = users.id
             WHERE subtasks.id = ?`,
            [id]
        );

        if (subtasks.length === 0) {
            return res.status(404).json({
                message: "Subtask not found"
            });
        }

        res.status(200).json({
            message: "Subtask fetched successfully",
            subtask: subtasks[0]
        });

    } catch (error) {
        console.log("Get Subtask By ID Error:", error);

        res.status(500).json({
            message: "Server error"
        });
    }
};
const updateSubtask = async (req, res) => {
    try {
        const { id } = req.params;

        const {
            title,
            description,
            status,
            priority,
            due_date,
            assigned_to
        } = req.body;

        if (!title || !status || !priority) {
            return res.status(400).json({
                message: "Title, status and priority are required"
            });
        }

        const [subtasks] = await db.execute(
            "SELECT * FROM subtasks WHERE id = ?",
            [id]
        );

        if (subtasks.length === 0) {
            return res.status(404).json({
                message: "Subtask not found"
            });
        }

        await db.execute(
            `UPDATE subtasks
             SET title = ?,
                 description = ?,
                 status = ?,
                 priority = ?,
                 due_date = ?,
                 assigned_to = ?
             WHERE id = ?`,
            [
                title,
                description || null,
                status,
                priority,
                due_date || null,
                assigned_to || null,
                id
            ]
        );

        res.status(200).json({
            message: "Subtask updated successfully"
        });

    } catch (error) {
        console.log("Update Subtask Error:", error);

        res.status(500).json({
            message: "Server error"
        });
    }
};
// Delete Subtask
const deleteSubtask = async (req, res) => {
    try {
        const { id } = req.params;

        const [subtasks] = await db.execute(
            "SELECT * FROM subtasks WHERE id = ?",
            [id]
        );

        if (subtasks.length === 0) {
            return res.status(404).json({
                message: "Subtask not found"
            });
        }
        await db.execute(
            "DELETE FROM subtasks WHERE id = ?",[id]
        );

        res.status(200).json({
            message: "Subtask deleted successfully"
        });

    } catch (error) {
        console.log("Delete Subtask Error:", error);

        res.status(500).json({
            message: "Server error"
        });
    }
};
module.exports = { 
    createSubtask ,
    getSubtasks,
    getSubtaskById,
    updateSubtask,
    deleteSubtask
};