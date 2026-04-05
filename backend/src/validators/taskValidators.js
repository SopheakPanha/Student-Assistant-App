import { body } from 'express-validator';

export const taskValidation = [
  body('title').trim().notEmpty().withMessage('Title is required'),
  body('description')
    .optional()
    .isString()
    .withMessage('Description must be text'),
  body('category')
    .optional()
    .isString()
    .isLength({ max: 40 })
    .withMessage('Category must be 40 characters or fewer'),
  body('tags')
    .optional()
    .isArray({ max: 10 })
    .withMessage('Tags must be an array with up to 10 items'),
  body('tags.*')
    .optional()
    .isString()
    .isLength({ max: 30 })
    .withMessage('Each tag must be 30 characters or fewer'),
  body('subtasks')
    .optional()
    .isArray({ max: 12 })
    .withMessage('Subtasks must be an array with up to 12 items'),
  body('subtasks.*.title')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Each subtask title is required')
    .isLength({ max: 120 })
    .withMessage('Each subtask title must be 120 characters or fewer'),
  body('subtasks.*.completed')
    .optional()
    .isBoolean()
    .withMessage('Subtask completion must be true or false'),
  body('dueDate')
    .notEmpty()
    .withMessage('Due date is required')
    .isISO8601()
    .withMessage('Due date must be a valid date'),
  body('priority')
    .isIn(['low', 'medium', 'high'])
    .withMessage('Priority must be low, medium, or high'),
  body('status')
    .isIn(['pending', 'completed'])
    .withMessage('Status must be pending or completed'),
];
