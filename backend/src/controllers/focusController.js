import Task from '../models/Task.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { pickFocusTask } from '../utils/taskMetrics.js';

export const getRecommendedFocusTask = asyncHandler(async (req, res) => {
  const tasks = await Task.find({ user: req.user._id }).lean();
  const task = pickFocusTask(tasks);

  res.json({
    task,
    message: task ? 'Focus recommendation generated successfully' : 'No pending tasks to focus on right now.',
  });
});

