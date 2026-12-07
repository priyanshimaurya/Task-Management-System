const express = require("express");
const cors = require("cors");

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Default req.body to {} if not parsed (prevents undefined destructuring errors)
app.use((req, res, next) => {
    if (!req.body) req.body = {};
    next();
});

// Routes
const authRoutes = require("./routes/authRoutes");
const projectRoutes = require("./routes/projectRoutes");
const taskRoutes = require("./routes/taskRoutes");
const subtaskRoutes = require("./routes/subtaskRoutes");
const calendarRoutes = require("./routes/calendarRoutes");

app.use("/api/auth", authRoutes);
app.use("/api/projects", projectRoutes);
app.use("/api/tasks", taskRoutes);
app.use("/api/subtasks", subtaskRoutes);
app.use("/api/calendar", calendarRoutes);

app.listen(5000, () => {
    console.log("Server running on port 5000");
});