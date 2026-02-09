import { Router } from 'express';
import { dashboardController } from '../controllers/dashboard.controller.js';

const router = Router();

/**
 * @route   GET /api/v1/dashboard/stats
 * @desc    Get dashboard statistics
 * @access  Private
 */
router.get('/stats', dashboardController.getStats);

/**
 * @route   GET /api/v1/dashboard/recent-runs
 * @desc    Get recent test runs
 * @access  Private
 */
router.get('/recent-runs', dashboardController.getRecentRuns);

export default router;
