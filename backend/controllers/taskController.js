const db = require("../config/db");

// Create Task
const createTask = async (req, res) => {
    try {
        const {
            user_id,
            project_id,
            created_by,
            assigned_to,
            title,
            description,
            status,
            due_date
        } = req.body;

        // Required fields check
        if (!user_id || !project_id || !created_by || !title) {
            return res.status(400).json({
                message: "Please fill all required fields"
            });
        }

        // Insert task into database
        const sql = `
            INSERT INTO tasks
            (user_id, project_id, created_by, assigned_to,
             title, description, status, due_date)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        `;

        const [result] = await db.execute(sql, [
            user_id,
            project_id,
            created_by,
            assigned_to || null,
            title,
            description || null,
            status || "pending",
            due_date || null
        ]);

        res.status(201).json({
            message: "Task created successfully",
            task_id: result.insertId
        });

    } catch (error) {
        console.log(error);

        res.status(500).json({
            message: "Server error"
        });
    }
};
// Get All Tasks
const getTasks = async (req, res) => {
    try {
        const [tasks] = await db.execute(`
            SELECT 
                tasks.id,
                tasks.title,
                tasks.description,
                tasks.status,
                tasks.due_date,
                tasks.created_at,
                project.project_name,
                users.name AS assigned_to_name
            FROM tasks
            LEFT JOIN project ON tasks.project_id = project.id
            LEFT JOIN users ON tasks.assigned_to = users.id
            ORDER BY tasks.id DESC
        `);

        res.status(200).json(tasks);

    } catch (error) {
        console.log(error);

        res.status(500).json({
            message: "Server error"
        });
    }
};
// Get Task By ID
const getTaskById = async (req, res) => {
    try {
        // URL se task ID lena
        const { id } = req.params;

        // Database se task find karna
        const [tasks] = await db.execute(
            "SELECT * FROM tasks WHERE id = ?",
            [id]
        );

        // Task nahi mila
        if (tasks.length === 0) {
            return res.status(404).json({
                message: "Task not found"
            });
        }

        // Task mil gaya
        res.status(200).json(tasks[0]);

    } catch (error) {
        console.log(error);

        res.status(500).json({
            message: "Server error"
        });
    }
};
// Update Task
const updateTask = async (req, res) => {
    try {
        // URL se task ID lena
        const { id } = req.params;

        // Body se updated data lena
        const {
            title,
            description,
            status,
            assigned_to,
            due_date
        } = req.body;

        // Check task exists or not
        const [tasks] = await db.execute(
            "SELECT * FROM tasks WHERE id = ?",
            [id]
        );

        if (tasks.length === 0) {
            return res.status(404).json({
                message: "Task not found"
            });
        }

        // Update task
        await db.execute(
            `UPDATE tasks
             SET title = ?, description = ?, status = ?,
                 assigned_to = ?, due_date = ?
             WHERE id = ?`,
            [
                title,
                description,
                status,
                assigned_to,
                due_date,
                id
            ]
        );

        res.status(200).json({
            message: "Task updated successfully"
        });

    } catch (error) {
        console.log(error);

        res.status(500).json({
            message: "Server error"
        });
    }
};
// Delete Task
const deleteTask = async (req, res) => {
    try {
        const { id } = req.params;
        const [tasks] = await db.execute(
            "SELECT * FROM tasks WHERE id = ?",
            [id]
        );

        if (tasks.length === 0) {
            return res.status(404).json({
                message: "Task not found"
            });
        }
        await db.execute(
            "DELETE FROM tasks WHERE id = ?",
            [id]
        );

        res.status(200).json({
            message: "Task deleted successfully"
        });

    } catch (error) {
        console.log("Delete Task Error:", error);

        res.status(500).json({
            message: "Server error"
        });
    }
};
module.exports = { 
    createTask,
    getTasks,
    getTaskById,
    updateTask,
    deleteTask
 };