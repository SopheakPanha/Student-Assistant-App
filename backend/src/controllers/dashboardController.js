import Task from '../models/Task.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { buildTaskSummary, pickRecommendedTask } from '../utils/taskMetrics.js';

export const getDashboardSummary = asyncHandler(async (req, res) => {
  const tasks = await Task.find({ user: req.user._id }).lean();
  res.json(buildTaskSummary(tasks));
});

export const getRecommendation = asyncHandler(async (req, res) => {
  const tasks = await Task.find({ user: req.user._id }).lean();
  const task = pickRecommendedTask(tasks);

  res.json({
    recommendation: task,
    message: task ? 'Recommended next task generated successfully' : 'No pending tasks available',
  });
});
