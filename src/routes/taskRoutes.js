const express = require('express');
const { createTask, getProjectTasks, updateTask, getTaskStats } = require('../controllers/taskController');
const { protect } = require('../middleware/authMiddleware');
const router = express.Router();

router.route('/').post(protect, createTask);
router.route('/stats').get(protect, getTaskStats);
router.route('/project/:projectId').get(protect, getProjectTasks);
router.route('/:id').patch(protect, updateTask);

module.exports = router;
