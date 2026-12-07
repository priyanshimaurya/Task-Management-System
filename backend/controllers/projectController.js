const db = require("../config/db");

// Create Project
const createProject = async (req, res) => {
    try {
        const { project_name, description, user_id } = req.body;
        if (!project_name || !user_id) {
            return res.status(400).json({
                message: "Project name and user ID are required"
            });
        }
        const [users] = await db.execute(
            "SELECT id FROM users WHERE id = ?",
            [user_id]
        );

        if (users.length === 0) {
            return res.status(404).json({
                message: "User not found"
            });
        }
        const sql = `INSERT INTO project (project_name, description, user_id)VALUES (?, ?, ?) `;

        const [result] = await db.execute(sql, [project_name,description || null,user_id ]);

        res.status(201).json({
            message: "Project created successfully",
            project_id: result.insertId
        });

    } catch (error) {
        console.log(error);

        res.status(500).json({
            message: "Server error"
        });
    }
};
const getProjects = async (req, res) => {
    try {
        const [projects] = await db.execute(`
            SELECT
                project.id,
                project.project_name,
                project.description,
                project.user_id,
                project.created_at,
                users.name AS created_by
            FROM project
            JOIN users ON project.user_id = users.id
            ORDER BY project.id DESC
        `);

        res.status(200).json(projects);

    } catch (error) {
        console.log(error);

        res.status(500).json({
            message: "Server error"
        });
    }
};
const getProjectById = async (req, res) => {
    try {
        const { id } = req.params;

        const [projects] = await db.execute(
            "SELECT * FROM project WHERE id = ?",
            [id]
        );

        if (projects.length === 0) {
            return res.status(404).json({
                message: "Project not found"
            });
        }

        res.status(200).json(projects[0]);

    } catch (error) {
        console.log(error);
        res.status(500).json({
            message: "Server error"
        });
    }
};
const updateProject = async (req, res) => {
    try {
        const { id } = req.params;
        const { project_name, description } = req.body;

        const [projects] = await db.execute(
            "SELECT * FROM project WHERE id = ?",
            [id]
        );

        if (projects.length === 0) {
            return res.status(404).json({
                message: "Project not found"
            });
        }

        await db.execute(
            `UPDATE project 
             SET project_name = ?, description = ?
             WHERE id = ?`,
            [project_name, description, id]
        );

        res.status(200).json({
            message: "Project updated successfully"
        });

    } catch (error) {
        console.log(error);

        res.status(500).json({
            message: "Server error"
        });
    }
};
// Delete Project
const deleteProject = async (req, res) => {
    try {
        const { id } = req.params;

        const [projects] = await db.execute(
            "SELECT * FROM project WHERE id = ?",
            [id]
        );

        if (projects.length === 0) {
            return res.status(404).json({
                message: "Project not found"
            });
        }

        await db.execute(
            "DELETE FROM project WHERE id = ?",
            [id]
        );

        res.status(200).json({
            message: "Project deleted successfully"
        });

    } catch (error) {
        console.log(error);

        res.status(500).json({
            message: "Server error"
        });
    }
};
module.exports = {
    createProject,
    getProjects,
    getProjectById,
    updateProject,
    deleteProject
};