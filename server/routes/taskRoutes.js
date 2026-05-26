const express = require('express');
const router = express.Router();
const Task = require('../models/Task');
const { protect } = require('../middleware/authMiddleware'); // 1. Import middleware

// ==========================================
// 1. CREATE: Add a new task linked to a user
// POST /api/tasks
// ==========================================
router.post('/', protect, async (req, res) => { // 2. Add 'protect' here
    try {
        const { title, description, status, dueDate } = req.body;
        
        const newTask = new Task({ 
            user: req.user._id, // Grab the user ID extracted by the middleware
            title, 
            description, 
            status, 
            dueDate 
        });
        
        const savedTask = await newTask.save();
        res.status(201).json(savedTask);
    } catch (error) {
        res.status(500).json({ message: "Error creating task", error: error.message });
    }
});

// ==========================================
// 2. READ: Fetch tasks belonging ONLY to logged-in user
// GET /api/tasks
// ==========================================
router.get('/', protect, async (req, res) => {
    try {
        // Query tasks WHERE user matches the currently authenticated user ID
        const tasks = await Task.find({ user: req.user._id }).sort({ createdAt: -1 });
        res.status(200).json(tasks);
    } catch (error) {
        res.status(500).json({ message: "Error fetching tasks", error: error.message });
    }
});

// ==========================================
// 3. READ: Fetch a SINGLE task by ID (with security check)
// GET /api/tasks/:id
// ==========================================
router.get('/:id', protect, async (req, res) => {
    try {
        const task = await Task.findById(req.params.id);
        
        if (!task) {
            return res.status(404).json({ message: "Task not found" });
        }
        
        // Security check: Does this task belong to the logged-in user?
        if (task.user.toString() !== req.user._id.toString()) {
            return res.status(401).json({ message: "Not authorized to view this task" });
        }
        
        res.status(200).json(task);
    } catch (error) {
        res.status(500).json({ message: "Error fetching task", error: error.message });
    }
});

// ==========================================
// 4. UPDATE: Modify an existing task (with security check)
// PUT /api/tasks/:id
// ==========================================
router.put('/:id', protect, async (req, res) => {
    try {
        const task = await Task.findById(req.params.id);

        if (!task) {
            return res.status(404).json({ message: 'Task not found' });
        }

        // Verify the authenticated user actually owns this task
        if (task.user.toString() !== req.user.id) {
            return res.status(401).json({ message: 'User not authorized to update this task' });
        }

        // Update the fields passed in the body, or keep the old ones
        task.title = req.body.title || task.title;
        task.description = req.body.description || task.description;
        task.status = req.body.status || task.status;

        const updatedTask = await task.save();
        res.status(200).json(updatedTask);
    } catch (error) {
        res.status(500).json({ message: 'Server Error', error: error.message });
    }
});

// ==========================================
// 5. DELETE: Remove a task (with security check)
// DELETE /api/tasks/:id
// ==========================================
router.delete('/:id', protect, async (req, res) => {
    try {
        const task = await Task.findById(req.params.id);

        if (!task) {
            return res.status(404).json({ message: "Task not found" });
        }

        // Security check: Does this task belong to the logged-in user?
        if (task.user.toString() !== req.user._id.toString()) {
            return res.status(401).json({ message: "Not authorized to delete this task" });
        }

        await Task.findByIdAndDelete(req.params.id);
        res.status(200).json({ message: "Task successfully deleted from cloud storage!" });
    } catch (error) {
        res.status(500).json({ message: "Error deleting task", error: error.message });
    }
});

module.exports = router;