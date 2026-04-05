import { validationResult } from 'express-validator';

export const validateRequest = (req, _res, next) => {
  const result = validationResult(req);

  if (result.isEmpty()) {
    return next();
  }

  const error = new Error(result.array().map((item) => item.msg).join(', '));
  error.statusCode = 400;
  throw error;
};

