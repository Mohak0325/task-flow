const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const auth = require('../middleware/auth');
const {
  getAllTasksHelper,
  getTaskStatsHelper,
  getTaskByIdHelper,
  createTaskHelper,
  updateTaskHelper,
  toggleTaskStatusHelper,
  deleteTaskHelper
  } = require('../controllers/taskController');

// Protect routes with auth middleware
router.use(auth);

// GET /api/tasks
router.get('/', getAllTasksHelper);

// GET /api/tasks/stats
router.get('/stats', getTaskStatsHelper);

// GET /api/tasks/:id
router.get('/:id', getTaskByIdHelper);

// POST /api/tasks
router.post('/', [
  body('title').trim().notEmpty().withMessage('Title is required').isLength({ max: 100 }).withMessage('Title too long'),
  body('description').optional().trim().isLength({ max: 500 }).withMessage('Description too long'),
  body('priority').optional().isIn(['low', 'medium', 'high']).withMessage('Invalid priority'),
  body('dueDate').optional({ nullable: true }).isISO8601().withMessage('Invalid date format'),
], createTaskHelper);

// PUT /api/tasks/:id
router.put('/:id', [
  body('title').optional().trim().notEmpty().withMessage('Title cannot be empty').isLength({ max: 100 }),
  body('description').optional().trim().isLength({ max: 500 }),
  body('status').optional().isIn(['pending', 'completed']),
  body('priority').optional().isIn(['low', 'medium', 'high']),
  body('dueDate').optional({ nullable: true }).isISO8601(),
], updateTaskHelper);

// PATCH /api/tasks/:id/toggle
router.patch('/:id/toggle', toggleTaskStatusHelper);

// DELETE /api/tasks/:id
router.delete('/:id', deleteTaskHelper);

module.exports = router;
