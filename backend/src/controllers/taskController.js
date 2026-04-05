import mongoose from 'mongoose';
import Task from '../models/Task.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const ensureValidObjectId = (id) => {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    const error = new Error('Invalid task id');
    error.statusCode = 400;
    throw error;
  }
};

const findOwnedTask = async (taskId, userId) => {
  ensureValidObjectId(taskId);
  const task = await Task.findOne({ _id: taskId, user: userId });

  if (!task) {
    const error = new Error('Task not found');
    error.statusCode = 404;
    throw error;
  }

  return task;
};

const parseArrayField = (value) => {
  if (!value) {
    return [];
  }

  if (Array.isArray(value)) {
    return value;
  }

  return String(value)
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);
};

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const normalizeSubtasks = (subtasks = []) =>
  subtasks
    .map((subtask) => ({
      title: subtask.title?.trim(),
      completed: Boolean(subtask.completed),
    }))
    .filter((subtask) => subtask.title);

const buildTaskPayload = (body) => ({
  title: body.title,
  description: body.description ?? '',
  category: body.category?.trim().toLowerCase() || 'general',
  tags: parseArrayField(body.tags),
  subtasks: normalizeSubtasks(body.subtasks),
  dueDate: body.dueDate,
  priority: body.priority,
  status: body.status,
});

const priorityWeight = {
  high: 3,
  medium: 2,
  low: 1,
};

export const getTasks = asyncHandler(async (req, res) => {
  const {
    status,
    priority,
    category,
    search,
    due,
    sortBy = 'dueDate',
    sortOrder = 'asc',
  } = req.query;

  const query = { user: req.user._id };

  if (status && status !== 'all') {
    query.status = status;
  }

  if (priority && priority !== 'all') {
    query.priority = priority;
  }

  if (category && category !== 'all') {
    query.category = category.toLowerCase();
  }

  if (search) {
    const safeSearch = escapeRegex(search);
    query.$or = [
      { title: { $regex: safeSearch, $options: 'i' } },
      { description: { $regex: safeSearch, $options: 'i' } },
      { tags: { $elemMatch: { $regex: safeSearch, $options: 'i' } } },
    ];
  }

  if (due === 'overdue') {
    query.dueDate = { $lt: new Date() };
    query.status = 'pending';
  }

  if (due === 'upcoming') {
    query.dueDate = { $gte: new Date() };
    query.status = 'pending';
  }

  const sortMap = {
    dueDate: { dueDate: sortOrder === 'desc' ? -1 : 1, createdAt: -1 },
    createdAt: { createdAt: sortOrder === 'desc' ? -1 : 1 },
    title: { title: sortOrder === 'desc' ? -1 : 1 },
  };

  let tasks = await Task.find(query).sort(sortMap[sortBy] || sortMap.dueDate);

  if (sortBy === 'priority') {
    tasks = tasks.sort((first, second) => {
      const diff = priorityWeight[first.priority] - priorityWeight[second.priority];
      return sortOrder === 'desc' ? -diff : diff;
    });
  }

  res.json({ tasks });
});

export const getTaskById = asyncHandler(async (req, res) => {
  const task = await findOwnedTask(req.params.id, req.user._id);
  res.json({ task });
});

export const createTask = asyncHandler(async (req, res) => {
  const task = await Task.create({
    ...buildTaskPayload(req.body),
    user: req.user._id,
  });

  res.status(201).json({ task });
});

export const updateTask = asyncHandler(async (req, res) => {
  const task = await findOwnedTask(req.params.id, req.user._id);
  const payload = buildTaskPayload(req.body);

  task.title = payload.title;
  task.description = payload.description;
  task.category = payload.category;
  task.tags = payload.tags;
  task.subtasks = payload.subtasks;
  task.dueDate = payload.dueDate;
  task.priority = payload.priority;
  task.status = payload.status;

  await task.save();
  res.json({ task });
});

export const toggleTaskStatus = asyncHandler(async (req, res) => {
  const task = await findOwnedTask(req.params.id, req.user._id);
  task.status = task.status === 'completed' ? 'pending' : 'completed';
  await task.save();

  res.json({ task });
});

export const toggleSubtaskStatus = asyncHandler(async (req, res) => {
  const task = await findOwnedTask(req.params.id, req.user._id);
  const subtask = task.subtasks.id(req.params.subtaskId);

  if (!subtask) {
    const error = new Error('Subtask not found');
    error.statusCode = 404;
    throw error;
  }

  subtask.completed = !subtask.completed;
  await task.save();

  res.json({ task });
});

export const deleteTask = asyncHandler(async (req, res) => {
  const task = await findOwnedTask(req.params.id, req.user._id);
  await task.deleteOne();
  res.json({ message: 'Task deleted successfully' });
});
