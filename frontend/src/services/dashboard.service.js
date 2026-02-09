import api from './api';

/**
 * Dashboard service
 * Handles dashboard stats and recent activity
 */
const dashboardService = {
  /**
   * Get dashboard statistics
   * @returns {Promise<Object>}
   */
  async getStats() {
    try {
      const response = await api.get('/dashboard/stats');
      return { success: true, data: response };
    } catch (error) {
      return { success: false, error };
    }
  },

  /**
   * Get recent collection runs
   * @param {number} limit - Number of runs to fetch
   * @returns {Promise<Array>}
   */
  async getRecentRuns(limit = 10) {
    try {
      const response = await api.get(`/dashboard/recent-runs?limit=${limit}`);
      return { success: true, data: response };
    } catch (error) {
      return { success: false, error };
    }
  },
};

export default dashboardService;
