const Task = require('../models/Task');
const { validationResult } = require('express-validator');


const getAllTasksHelper = async (req, res) => {
    try {
        const { search, status, priority, page = 1, limit = 10, sortBy = 'createdAt', order = 'desc' } = req.query;
    
        const query = { userId: req.userId };
    
        if (status && ['pending', 'completed'].includes(status)) {
          query.status = status;
        }
    
        if (priority && ['low', 'medium', 'high'].includes(priority)) {
          query.priority = priority;
        }
    
        if (search) {
          query.$or = [
            { title: { $regex: search, $options: 'i' } },
            { description: { $regex: search, $options: 'i' } },
          ];
        }
    
        const pageNum = Math.max(1, parseInt(page));
        const limitNum = Math.min(50, Math.max(1, parseInt(limit)));
        const skip = (pageNum - 1) * limitNum;
        const sortOrder = order === 'asc' ? 1 : -1;
        const validSortFields = ['createdAt', 'updatedAt', 'title', 'priority', 'dueDate'];
        const sortField = validSortFields.includes(sortBy) ? sortBy : 'createdAt';
    
        const [tasks, total] = await Promise.all([
          Task.find(query).sort({ [sortField]: sortOrder }).skip(skip).limit(limitNum),
          Task.countDocuments(query),
        ]);
    
        res.json({
          tasks,
          pagination: {
            total,
            page: pageNum,
            limit: limitNum,
            totalPages: Math.ceil(total / limitNum),
            hasMore: pageNum < Math.ceil(total / limitNum),
          },
        });
    } catch (error) {
    res.status(500).json({ message: 'Failed to fetch tasks.', error: error.message });
    }
}

const getTaskStatsHelper = async (req, res) => {
    try {
        const [total, completed, pending] = await Promise.all([
            Task.countDocuments({ userId: req.userId }),
            Task.countDocuments({ userId: req.userId, status: 'completed' }),
            Task.countDocuments({ userId: req.userId, status: 'pending' }),
        ]);
        res.json({ total, completed, pending });
    } catch (error) {
    res.status(500).json({ message: 'Failed to fetch stats.' });
    }
}

const getTaskByIdHelper = async (req, res) => {
  try {
    const task = await Task.findOne({ _id: req.params.id, userId: req.userId });
    if (!task) return res.status(404).json({ message: 'Task not found.' });
    res.json({ task });
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch task.', error: error.message });
  }
}

const createTaskHelper = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ message: errors.array()[0].msg });
    }

    const { title, description, priority, dueDate } = req.body;
    const task = new Task({ title, description, priority, dueDate: dueDate || null, userId: req.userId });
    await task.save();
    res.status(201).json({ message: 'Task created successfully!', task });
  } catch (error) {
    res.status(500).json({ message: 'Failed to create task.', error: error.message });
  }
}

const updateTaskHelper = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ message: errors.array()[0].msg });
    }

    const task = await Task.findOneAndUpdate(
      { _id: req.params.id, userId: req.userId },
      { $set: req.body },
      { new: true, runValidators: true }
    );

    if (!task) return res.status(404).json({ message: 'Task not found.' });
    res.json({ message: 'Task updated successfully!', task });
  } catch (error) {
    res.status(500).json({ message: 'Failed to update task.', error: error.message });
  }
}

const toggleTaskStatusHelper = async (req, res) => {
  try {
    const task = await Task.findOne({ _id: req.params.id, userId: req.userId });
    if (!task) return res.status(404).json({ message: 'Task not found.' });

    task.status = task.status === 'pending' ? 'completed' : 'pending';
    await task.save();
    res.json({ message: `Task marked as ${task.status}!`, task });
  } catch (error) {
    res.status(500).json({ message: 'Failed to toggle task.', error: error.message });
  }
}

const deleteTaskHelper = async (req, res) => {
  try {
    const task = await Task.findOneAndDelete({ _id: req.params.id, userId: req.userId });
    if (!task) return res.status(404).json({ message: 'Task not found.' });
    res.json({ message: 'Task deleted successfully!' });
  } catch (error) {
    res.status(500).json({ message: 'Failed to delete task.', error: error.message });
  }
}

module.exports = {
    getAllTasksHelper,
    getTaskStatsHelper,
    getTaskByIdHelper,
    createTaskHelper,
    updateTaskHelper,
    toggleTaskStatusHelper,
    deleteTaskHelper
}