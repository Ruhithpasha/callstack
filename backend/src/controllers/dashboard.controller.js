import { dashboardService } from '../services/dashboard.service.js';

/**
 * Dashboard Controller
 * Handles dashboard-related requests
 */
export const dashboardController = {
  /**
   * Get dashboard statistics
   * @route GET /api/v1/dashboard/stats
   */
  async getStats(req, res, next) {
    try {
      const stats = await dashboardService.getStats();

      res.status(200).json({
        success: true,
        data: stats,
      });
    } catch (error) {
      next(error);
    }
  },

  /**
   * Get recent test runs
   * @route GET /api/v1/dashboard/recent-runs
   */
  async getRecentRuns(req, res, next) {
    try {
      const limit = parseInt(req.query.limit) || 10;
      const runs = await dashboardService.getRecentRuns(limit);

      res.status(200).json({
        success: true,
        data: runs,
      });
    } catch (error) {
      next(error);
    }
  },
};
