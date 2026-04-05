import { Router } from 'express';
import { getRecommendedFocusTask } from '../controllers/focusController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = Router();

router.use(protect);

router.get('/recommend', getRecommendedFocusTask);

export default router;

