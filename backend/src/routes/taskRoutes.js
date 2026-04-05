import { Router } from 'express';
import {
  createTask,
  deleteTask,
  getTaskById,
  getTasks,
  toggleSubtaskStatus,
  toggleTaskStatus,
  updateTask,
} from '../controllers/taskController.js';
import { protect } from '../middleware/authMiddleware.js';
import { validateRequest } from '../middleware/validateRequest.js';
import { taskValidation } from '../validators/taskValidators.js';

const router = Router();

router.use(protect);

router.route('/').get(getTasks).post(taskValidation, validateRequest, createTask);
router.route('/:id').get(getTaskById).put(taskValidation, validateRequest, updateTask).delete(deleteTask);
router.patch('/:id/toggle', toggleTaskStatus);
router.patch('/:id/subtasks/:subtaskId/toggle', toggleSubtaskStatus);

export default router;
