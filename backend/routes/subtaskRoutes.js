const express = require("express");
const router = express.Router();

const {
    createSubtask,
    getSubtasks,
    getSubtaskById,
    updateSubtask,
    deleteSubtask
} = require("../controllers/subtaskController");

router.post("/task/:taskId", createSubtask);
router.get("/task/:taskId", getSubtasks);
router.get("/:id", getSubtaskById);
router.put("/:id", updateSubtask);
router.delete("/:id", deleteSubtask);

module.exports = router;