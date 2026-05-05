const Task = require('../models/Task');

// @desc    Create new task
// @route   POST /api/tasks
// @access  Private
const createTask = async (req, res) => {
    const { title, description, project, assignedTo, dueDate, priority } = req.body;

    try {
        const task = await Task.create({
            title,
            description,
            project,
            assignedTo,
            dueDate,
            priority: priority || 'Medium'
        });

        const populatedTask = await Task.findById(task._id).populate('assignedTo', 'name email');
        res.status(201).json(populatedTask);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get tasks for a project
// @route   GET /api/tasks/project/:projectId
// @access  Private
const getProjectTasks = async (req, res) => {
    try {
        const tasks = await Task.find({ project: req.params.projectId })
            .populate('assignedTo', 'name email');
        res.json(tasks);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Update task status
// @route   PATCH /api/tasks/:id
// @access  Private
const updateTask = async (req, res) => {
    try {
        const task = await Task.findById(req.params.id);

        if (!task) {
            return res.status(404).json({ message: 'Task not found' });
        }

        const isAdmin = req.user.role === 'Admin';
        const isAssignedMember = task.assignedTo.toString() === req.user._id.toString();

        if (!isAdmin && !isAssignedMember) {
            return res.status(403).json({ message: 'Not authorized to update this task' });
        }

        // If user is member but not admin, they can ONLY update status
        if (!isAdmin && isAssignedMember) {
            if (req.body.title || req.body.description || req.body.assignedTo || req.body.dueDate || req.body.priority) {
                return res.status(403).json({ message: 'Members can only update task status' });
            }
            task.status = req.body.status || task.status;
        } else {
            // Admin can update everything
            task.status = req.body.status || task.status;
            task.title = req.body.title || task.title;
            task.description = req.body.description || task.description;
            task.assignedTo = req.body.assignedTo || task.assignedTo;
            task.dueDate = req.body.dueDate || task.dueDate;
            task.priority = req.body.priority || task.priority;
        }

        const updatedTask = await task.save();
        const populatedTask = await Task.findById(updatedTask._id).populate('assignedTo', 'name email');
        res.json(populatedTask);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get dashboard stats
// @route   GET /api/tasks/stats
// @access  Private
const getTaskStats = async (req, res) => {
    try {
        const userId = req.user._id;
        const tasks = await Task.find({ assignedTo: userId });

        const stats = {
            total: tasks.length,
            todo: tasks.filter(t => t.status === 'Todo').length,
            inProgress: tasks.filter(t => t.status === 'In Progress').length,
            completed: tasks.filter(t => t.status === 'Completed').length,
            overdue: tasks.filter(t => t.status !== 'Completed' && new Date(t.dueDate) < new Date()).length
        };

        res.json(stats);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = { createTask, getProjectTasks, updateTask, getTaskStats };
