import { Router } from 'express';
import {
  getDashboardSummary,
  getRecommendation,
} from '../controllers/dashboardController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = Router();

router.use(protect);

router.get('/summary', getDashboardSummary);
router.get('/recommendation', getRecommendation);

export default router;

